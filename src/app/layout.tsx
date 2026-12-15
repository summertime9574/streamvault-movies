import React from "react";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata = {
title: "StreamVault — Multi-Server Movie Streaming",
description: "Stream movies across multiple servers, save offline, and get Google-personalized recommendations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
return (
<html lang="en">
  <body className="bg-[#0B0F19] text-slate-100 antialiased">
    <Providers>{children}</Providers>
  </body>
</html>
);
}