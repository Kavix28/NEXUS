/**
 * API route handler for executing code submissions.
 * Makes requests to Piston API for code execution with:
 * - Input validation
 * - Language mapping (Monaco → Piston)
 * - Request cancellation support
 * - Execution metadata
 * - Error handling
 *
 */
import { NextResponse } from 'next/server';
import { mapMonacoToPiston } from '@/lib/language-mapping';
// export const runtime = 'edge';
const PISTON_API_URL = 'https://emkc.org/api/v2/piston/execute';
interface RequestBody {
  code: string;
  language: string;
  args?: string[];
  stdin?: string;
}
export async function POST(request: Request) {
  try {
    const body: RequestBody = await request.json();
    // Validate request body
    if (!body.code) {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }
    if (!body.language) {
      return NextResponse.json(
        { error: 'Language is required' },
        { status: 400 },
      );
    }

    // Map Monaco language ID to Piston language name
    const languageMapping = mapMonacoToPiston(body.language);
    if (!languageMapping.success) {
      return NextResponse.json(
        {
          error: languageMapping.error,
          errorType: languageMapping.errorType,
          language: body.language,
        },
        { status: 400 },
      );
    }

    const controller = new AbortController();
    request.signal.addEventListener('abort', () => {
      controller.abort();
    });
    const response = await fetch(PISTON_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        language: languageMapping.pistonLanguage,
        version: '*',
        files: [{ content: body.code }],
        stdin: body.stdin || '',
        args: Array.isArray(body.args) ? body.args : [],
        run_timeout: 30000, // 30 seconds timeout
        compile_timeout: 30000,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    const data = await response.json();
    // Add execution metadata to response
    const metadata = {
      args: body.args || [],
      stdin: body.stdin || '',
      timestamp: new Date().toISOString(),
    };
    return NextResponse.json({
      ...data,
      metadata,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return NextResponse.json(
        { error: 'Code execution cancelled' },
        { status: 499 }, // Using 499 Client Closed Request
      );
    }
    console.error('Code execution error:', error);
    return NextResponse.json(
      { error: 'Failed to execute code' },
      { status: 500 },
    );
  }
}
