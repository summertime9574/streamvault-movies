"use client";

import React, { useEffect, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { BookmarkCheck, Calendar, Film, LogIn, LogOut, Sparkles } from "lucide-react";
import { MoviePlayer, StreamMovie } from "@/components/MoviePlayer";

interface TmdbMovie {
id: number;
title: string;
overview: string;
release_date?: string;
}

export default function HomePage() {
const { data: session } = useSession();
const [movies, setMovies] = useState<StreamMovie[]>([]);
const [selectedId, setSelectedId] = useState<string>("");
const [offlineQueue, setOfflineQueue] = useState<string[]>([]);
const [upcoming, setUpcoming] = useState<TmdbMovie[]>([]);
const [recommendations, setRecommendations] = useState<TmdbMovie[]>([]);

useEffect(() => {
const saved = localStorage.getItem("streamvault_offline_queue");
if (saved) {
  try {
    setOfflineQueue(JSON.parse(saved));
  } catch {}
}
}, []);

useEffect(() => {
const seedId = session?.user?.email ? "157336" : "27205";
fetch(`/api/catalog?seedId=${seedId}`)
  .then((res) => res.json())
  .then((data) => {
    setMovies(data.movies ?? []);
    setUpcoming(data.upcoming ?? []);
    setRecommendations(data.recommendations ?? []);
    if (data.movies?.length > 0) {
      setSelectedId((prev) => prev || data.movies[0].id);
    }
  })
  .catch(() => {});
}, [session?.user?.email]);

const handleSavedOffline = (movieId: string) => {
setOfflineQueue((prev) => {
  const next = prev.includes(movieId) ? prev : [...prev, movieId];
  localStorage.setItem("streamvault_offline_queue", JSON.stringify(next));
  return next;
});
};

const activeMovie = movies.find((m) => m.id === selectedId) ?? movies[0] ?? null;

return (
<main className="min-h-screen max-w-6xl mx-auto p-6 space-y-8">
  <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
    <div>
      <h1 className="text-2xl font-extrabold text-emerald-400">StreamVault</h1>
      <p className="text-xs text-slate-400">
        Multi-Server Streaming · Offline Watch-Later Queue · Google OAuth Recommendations
      </p>
    </div>

    <div className="flex items-center gap-3">
      {session?.user ? (
        <>
          <span className="text-xs text-slate-300">
            Signed in as <strong className="text-emerald-300">{session.user.name || session.user.email}</strong>
          </span>
          <button
            type="button"
            onClick={() => signOut()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold hover:border-slate-500"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => signIn("google")}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
        >
          <LogIn className="h-3.5 w-3.5" /> Sign in with Google
        </button>
      )}
    </div>
  </header>

  {activeMovie && (
    <section className="space-y-4">
      <MoviePlayer movie={activeMovie} onSavedOffline={handleSavedOffline} />

      <div className="flex flex-wrap gap-2">
        {movies.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedId(m.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold border ${
              m.id === activeMovie.id
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                : "border-slate-800 bg-slate-900 text-slate-300"
            }`}
          >
            <Film className="h-3.5 w-3.5" /> {m.title}
            {m.isEarlyAccess && (
              <span className="ml-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                Early
              </span>
            )}
          </button>
        ))}
      </div>
    </section>
  )}

  <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
        <BookmarkCheck className="h-4 w-4" /> Offline Watch-Later Queue ({offlineQueue.length})
      </div>
      {offlineQueue.length === 0 ? (
        <p className="text-xs text-slate-400">
          No offline downloads yet. Click &ldquo;Download Later&rdquo; in the player to cache a movie for offline viewing.
        </p>
      ) : (
        <ul className="space-y-2">
          {offlineQueue.map((id) => {
            const item = movies.find((m) => m.id === id);
            if (!item) return null;
            return (
              <li
                key={id}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="font-semibold text-white hover:text-emerald-300"
                >
                  {item.title}
                </button>
                <span className="font-mono text-emerald-400">Offline Ready</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>

    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
        <Sparkles className="h-4 w-4" /> Recommended for You (TMDB + Google OAuth)
      </div>
      {recommendations.length === 0 ? (
        <p className="text-xs text-slate-400">
          Add TMDB_API_KEY in .env.local and sign in with Google to load personalized recommendations.
        </p>
      ) : (
        <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {recommendations.map((rec) => (
            <li key={rec.id} className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs">
              <div className="font-semibold text-white">{rec.title}</div>
              <div className="text-[11px] text-slate-400 line-clamp-2">{rec.overview}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  </section>

  <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
    <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
      <Calendar className="h-4 w-4" /> Upcoming &amp; Early Releases (TMDB)
    </div>
    {upcoming.length === 0 ? (
      <p className="text-xs text-slate-400">
        Set TMDB_API_KEY in .env.local to pull live upcoming and early-release movie dates.
      </p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {upcoming.map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
            <div className="font-semibold text-xs text-white">{item.title}</div>
            <div className="font-mono text-[11px] text-amber-300">Release: {item.release_date || "TBA"}</div>
            <p className="text-[11px] text-slate-400 line-clamp-2">{item.overview}</p>
          </div>
        ))}
      </div>
    )}
  </section>
</main>
);
}