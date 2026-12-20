import { existsSync } from "node:fs"
import path from "node:path"

// Next.js only reads apps/web/.env, but this monorepo keeps one .env at its root. On Vercel the file does not exist.
const rootEnv = path.join(import.meta.dirname, "../../.env")
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv)
// That file holds the production URL; without it Auth.js uses the host of the request, so local login stays local.
if (process.env.NODE_ENV === "development") delete process.env.NEXTAUTH_URL

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@workspace/ui", "@workspace/database"],
}


export default nextConfig
