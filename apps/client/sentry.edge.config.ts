/**
 * This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
 *
 * code by Sentry CLI.
 */
import * as Sentry from '@sentry/nextjs';
import { IS_DEV_ENV } from '@/lib/constants';
// Don't initialize Sentry in CI
const isCi = process.env.CI === 'true';
if (!isCi) {
  Sentry.init({
    dsn: 'process.env.NEXT_PUBLIC_SENTRY_DSN',
    enabled: !IS_DEV_ENV, // Disable Sentry in development
    tracesSampleRate: 1, // Sample rate for performance monitoring
    debug: false, // Print useful information to the console while setting up Sentry
  });
}
