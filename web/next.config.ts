import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

// Dress photos are served from the Supabase Storage bucket "products".
function supabaseHost() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return "qzoehcyzougtlioeauyf.supabase.co";
  }
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: supabaseHost(),
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

// Sentry stays off while NEXT_PUBLIC_SENTRY_DSN is empty.
// When a Sentry project exists: add org, project, and authToken, then set
// sourcemaps.upload to true to upload source maps.
export default withSentryConfig(nextConfig, {
  silent: true,
  telemetry: false,
  sourcemaps: { upload: false },
});
