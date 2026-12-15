"use client";

import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Download, Server, WifiOff } from "lucide-react";
import { getOfflineUrl, saveMovieOffline } from "@/lib/offlineStore";

export interface StreamServer {
id: string;
name: string;
quality: string;
streamUrl: string;
}

export interface StreamMovie {
id: string;
title: string;
overview: string;
releaseDate: string;
isEarlyAccess?: boolean;
servers: StreamServer[];
}

export function MoviePlayer({
movie,
onSavedOffline,
}: {
movie: StreamMovie;
onSavedOffline: (movieId: string) => void;
}) {
const videoRef = useRef<HTMLVideoElement | null>(null);
const [serverIndex, setServerIndex] = useState(0);
const [offlineSrc, setOfflineSrc] = useState<string | null>(null);
const [useOffline, setUseOffline] = useState(false);
const [status, setStatus] = useState("Ready");
const [errorMsg, setErrorMsg] = useState<string | null>(null);
const [saving, setSaving] = useState(false);

const server = movie.servers[serverIndex] ?? movie.servers[0];

useEffect(() => {
setServerIndex(0);
setUseOffline(false);
setErrorMsg(null);
getOfflineUrl(movie.id).then(setOfflineSrc).catch(() => setOfflineSrc(null));
}, [movie.id]);

useEffect(() => {
const video = videoRef.current;
if (!video) return;
let hls: Hls | null = null;
setErrorMsg(null);

if (useOffline && offlineSrc) {
  video.src = offlineSrc;
  video.load();
  setStatus("Playing from Offline Storage");
  return;
}

if (!server) return;

if (server.streamUrl.endsWith(".m3u8") && Hls.isSupported()) {
  hls = new Hls();
  hls.loadSource(server.streamUrl);
  hls.attachMedia(video);
  setStatus(`HLS · ${server.name}`);
  hls.on(Hls.Events.ERROR, (_, data) => {
    if (data.fatal) {
      setErrorMsg(`HLS stream error on ${server.name}`);
      if (serverIndex < movie.servers.length - 1) {
        setServerIndex((i) => i + 1);
        setStatus("Switched to backup server");
      }
    }
  });
} else {
  video.src = server.streamUrl;
  video.load();
  setStatus(`${server.name} (${server.quality})`);
}

return () => {
  if (hls) hls.destroy();
};
}, [movie.servers.length, offlineSrc, server, serverIndex, useOffline]);

const handleDownload = async () => {
if (!server?.streamUrl) return;
setSaving(true);
setErrorMsg(null);
try {
  const mode = await saveMovieOffline(movie.id, server.streamUrl);
  const localUrl = await getOfflineUrl(movie.id);
  if (localUrl) setOfflineSrc(localUrl);
  setStatus(
    mode === "indexeddb"
      ? "Saved for Offline Viewing"
      : "Added to Queue & Started File Download"
  );
  onSavedOffline(movie.id);
} catch (err) {
  setErrorMsg(err instanceof Error ? err.message : "Download failed on this server URL.");
} finally {
  setSaving(false);
}
};

return (
<div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3 text-white">
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div>
      <h2 className="text-lg font-bold">{movie.title}</h2>
      <p className="text-xs text-slate-400">{status}</p>
    </div>
    <div className="flex items-center gap-2">
      {offlineSrc && (
        <button
          type="button"
          onClick={() => setUseOffline((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-sky-400 bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-200"
        >
          <WifiOff className="h-3.5 w-3.5" />
          {useOffline ? "Online Server" : "Watch Offline"}
        </button>
      )}
      <button
        type="button"
        disabled={saving}
        onClick={handleDownload}
        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
      >
        <Download className="h-3.5 w-3.5" />
        {saving ? "Saving..." : "Download Later"}
      </button>
    </div>
  </div>

  {errorMsg && (
    <div className="rounded-lg border border-red-500/50 bg-red-950/40 px-3 py-2 text-xs text-red-300">
      {errorMsg}
    </div>
  )}

  <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
    <video
      ref={videoRef}
      controls
      playsInline
      onError={() =>
        setErrorMsg(`Video failed to load from ${server?.name ?? "selected server"}. Try another server.`)
      }
      className="h-full w-full"
    />
  </div>

  <div className="flex flex-wrap items-center gap-2">
    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
      <Server className="h-3.5 w-3.5 text-emerald-400" /> Servers:
    </span>
    {movie.servers.map((s, idx) => (
      <button
        key={s.id}
        type="button"
        onClick={() => {
          setUseOffline(false);
          setServerIndex(idx);
        }}
        className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
          !useOffline && idx === serverIndex
            ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
            : "border-slate-700 bg-slate-950 text-slate-300"
        }`}
      >
        {s.name} ({s.quality})
      </button>
    ))}
  </div>
</div>
);
}