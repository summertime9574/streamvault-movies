const DB_NAME = "StreamVaultOfflineDB";
const STORE_NAME = "videos";

function openDb(): Promise<IDBDatabase> {
return new Promise((resolve, reject) => {
const req = indexedDB.open(DB_NAME, 1);
req.onupgradeneeded = () => {
  const db = req.result;
  if (!db.objectStoreNames.contains(STORE_NAME)) {
    db.createObjectStore(STORE_NAME, { keyPath: "movieId" });
  }
};
req.onsuccess = () => resolve(req.result);
req.onerror = () => reject(req.error);
});
}

export async function saveMovieOffline(movieId: string, url: string): Promise<void> {
const res = await fetch(url);
if (!res.ok) throw new Error("Unable to download video");
const blob = await res.blob();
const db = await openDb();
await new Promise<void>((resolve, reject) => {
const tx = db.transaction(STORE_NAME, "readwrite");
tx.objectStore(STORE_NAME).put({ movieId, blob, savedAt: Date.now() });
tx.oncomplete = () => resolve();
tx.onerror = () => reject(tx.error);
});
}

export async function getOfflineUrl(movieId: string): Promise<string | null> {
const db = await openDb();
return new Promise((resolve, reject) => {
const tx = db.transaction(STORE_NAME, "readonly");
const req = tx.objectStore(STORE_NAME).get(movieId);
req.onsuccess = () => {
  const rec = req.result as { blob?: Blob } | undefined;
  resolve(rec?.blob ? URL.createObjectURL(rec.blob) : null);
};
req.onerror = () => reject(req.error);
});
}