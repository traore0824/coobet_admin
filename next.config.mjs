import { reglages } from "./marques.mjs"

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: reglages,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Liste des APK tenue par SUPER PRO Souman (/opt/superpro/maj/applications.json)
  async rewrites() {
    return (reglages.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || "").includes("souman.io")
      ? [{ source: "/liste-applications.json", destination: "https://superpro.souman.io/maj/applications.json" }]
      : []
  },
}

export default nextConfig
