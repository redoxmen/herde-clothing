import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

// Sentry stays off while NEXT_PUBLIC_SENTRY_DSN is empty.
// When a Sentry project exists: add org, project, and authToken, then set
// sourcemaps.upload to true to upload source maps.
export default withSentryConfig(nextConfig, {
  silent: true,
  telemetry: false,
  sourcemaps: { upload: false },
});
