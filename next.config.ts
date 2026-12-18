import type { NextConfig } from "next";

const staticExport = process.env.SPARESORT_STATIC_EXPORT === "1";

const config: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  ...(staticExport ? { output: "export", trailingSlash: true } : {}),
};

export default config;
