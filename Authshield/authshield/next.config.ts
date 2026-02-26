import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These packages use native Node APIs and must not be bundled for the Edge
  serverExternalPackages: ["mongoose", "bcryptjs", "jsonwebtoken"],
};

export default nextConfig;
