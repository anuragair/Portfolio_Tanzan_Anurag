import type { NextConfig } from "next";
const nextConfig: NextConfig = { output: "export", poweredByHeader: false, outputFileTracingRoot: process.cwd() };
export default nextConfig;
