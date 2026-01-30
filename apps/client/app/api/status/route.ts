/**
 * API route handler for fetching server status from BetterStack.
 * 
 * Features:
 * - Optional BetterStack integration (graceful degradation)
 * - Environment-aware status reporting
 * - No console spam in development
 * 
 * Behavior:
 * - If BETTERSTACK_API_KEY is set: Fetch real status from BetterStack
 * - If not set: Return "unavailable" status (not an error)
 * 
 * This allows the app to work perfectly fine without monitoring configured.
 */
import { NextResponse } from 'next/server';
import { KASCA_SERVER_MONITOR_ID } from '@/lib/constants';
import type { BetterStackResponse } from '@/components/status/types';

// Check if BetterStack monitoring is configured
const MONITORING_ENABLED = Boolean(process.env.BETTERSTACK_API_KEY);

// Log once on server startup (not per request)
if (!MONITORING_ENABLED && process.env.NODE_ENV === 'development') {
  console.log('[Status API] BetterStack monitoring not configured (optional)');
}

export async function GET() {
  // If monitoring is not configured, return unavailable status
  // This is NOT an error - it's expected behavior in dev environments
  if (!MONITORING_ENABLED) {
    return NextResponse.json({
      data: null,
      monitoring: {
        enabled: false,
        reason: 'BetterStack API key not configured',
      },
    });
  }

  // Monitoring is configured - fetch real status
  try {
    const response = await fetch(
      `https://uptime.betterstack.com/api/v2/monitors/${KASCA_SERVER_MONITOR_ID}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.BETTERSTACK_API_KEY}`,
        },
        next: {
          revalidate: 15, // Cache for 15 seconds
        },
      },
    );

    if (!response.ok) {
      // BetterStack API error - this IS worth logging
      console.error('[Status API] BetterStack returned error:', response.status);

      return NextResponse.json({
        data: null,
        monitoring: {
          enabled: true,
          error: 'BetterStack API error',
        },
      });
    }

    const data = (await response.json()) as BetterStackResponse;

    return NextResponse.json({
      ...data,
      monitoring: {
        enabled: true,
      },
    });

  } catch (error) {
    // Network or parsing error
    console.error('[Status API] Failed to fetch from BetterStack:', error);

    return NextResponse.json({
      data: null,
      monitoring: {
        enabled: true,
        error: 'Network or API error',
      },
    });
  }
}
