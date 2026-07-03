/**
 * Plotline runs mounted at the hub sub-path /plotline (PLAT-001), and the same
 * build must also work standalone. basePath/assetPrefix are driven by
 * NEXT_PUBLIC_BASE_PATH (default '/plotline'); set it to '' to serve at root.
 * @type {import('next').NextConfig}
 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/plotline';
const isProd = process.env.NODE_ENV === 'production';

const nextConfig = {
  output: 'export',
  basePath: BASE_PATH || undefined,
  // basePath already prefixes _next assets. assetPrefix is only needed for the
  // built/deployed artifact (CDN/sub-path host); applying it under `next dev`
  // makes Next mis-emit some app chunks without the prefix (404 → no hydration).
  assetPrefix: isProd && BASE_PATH ? BASE_PATH : undefined,
  images: { unoptimized: true },
  trailingSlash: true,
};

module.exports = nextConfig;
