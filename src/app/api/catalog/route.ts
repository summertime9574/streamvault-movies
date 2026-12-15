import { NextRequest, NextResponse } from "next/server";

const STARTER_MOVIES = [
{
id: "local-sample-movie",
title: "Local Feature Film (Stream & Offline Queue)",
overview: "Streamed directly from public/videos/sample.mp4 and cached locally in IndexedDB for offline viewing.",
releaseDate: "2026-12-02",
isEarlyAccess: false,
servers: [
  {
    id: "srv-local-primary",
    name: "Server Alpha (Local Host)",
    quality: "HD",
    streamUrl: "/videos/sample.mp4",
  },
  {
    id: "srv-local-mirror",
    name: "Server Beta (Local Mirror)",
    quality: "HD",
    streamUrl: "/videos/sample.mp4",
  },
],
},
];

export async function GET(req: NextRequest) {
const apiKey = process.env.TMDB_API_KEY;
const seedId = req.nextUrl.searchParams.get("seedId") || "27205";

let upcoming: unknown[] = [];
let recommendations: unknown[] = [];

if (apiKey) {
const [upRes, recRes] = await Promise.all([
  fetch(`https://api.themoviedb.org/3/movie/upcoming?api_key=${apiKey}&language=en-US&page=1`),
  fetch(`https://api.themoviedb.org/3/movie/${encodeURIComponent(seedId)}/recommendations?api_key=${apiKey}&language=en-US&page=1`),
]);
if (upRes.ok) {
  const upData = await upRes.json();
  upcoming = Array.isArray(upData.results) ? upData.results.slice(0, 6) : [];
}
if (recRes.ok) {
  const recData = await recRes.json();
  recommendations = Array.isArray(recData.results) ? recData.results.slice(0, 6) : [];
}
}

return NextResponse.json({
movies: STARTER_MOVIES,
upcoming,
recommendations,
});
}