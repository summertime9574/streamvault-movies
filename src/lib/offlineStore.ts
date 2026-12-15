export async function saveMovieOffline(movieId: string, url: string): Promise<"indexeddb" | "direct-download"> {
if (!url) {
throw new Error("Missing video stream URL.");
}

const link = document.createElement("a");
link.href = url;
link.download = `${movieId}.mp4`;
link.rel = "noopener";
document.body.appendChild(link);
link.click();
link.remove();

return "direct-download";
}

export async function getOfflineUrl(_movieId: string): Promise<string | null> {
return null;
}