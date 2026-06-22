import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Capas vêm do Supabase Storage e de APIs externas (Google Books).
    // O hostname do Supabase é dinâmico, então liberamos via remotePatterns amplos.
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "**.supabase.in" },
      { protocol: "https", hostname: "books.google.com" },
      { protocol: "http", hostname: "books.google.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
