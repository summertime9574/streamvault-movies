import { NextRequest, NextResponse } from "next/server";

const STARTER_MOVIES = [
{
id: "big-buck-bunny",
title: "Big Buck Bunny (Open Cinema 1080p)",
overview: "Open-source animated feature streamed across redundant CDN mirrors with offline download support.",
releaseDate: "2008-05-30",
isEarlyAccess: false,
servers: [
  {
    id: "srv-alpha",
    name: "Server Alpha (Primary CDN)",
    quality: "1080p",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  },
  {
    id: "srv-beta",
    name: "Server Beta (Backup Mirror)",
    quality: "720p",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  },
],
},
{
id: "sintel-early",
title: "Sintel (Early Access Showcase)",
overview: "Blender Open Movie showcase configured for early-release testing and offline browser caching.",
releaseDate: "2026-12-20",
isEarlyAccess: true,
servers: [
  {
    id: "srv-sintel-1",
    name: "Server Alpha (Early Stream)",
    quality: "1080p",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  },
  {
    id: "srv-sintel-2",
    name: "Server Gamma (Low Bandwidth)",
    quality: "480p",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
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