import { NextResponse } from 'next/server';
import { verifyIdToken } from '@/config/firebaseAdmin';

/**
 * Verifies the Bearer Firebase ID token on a Next.js Request.
 * Returns `{ user }` on success or `{ errorResponse }` on failure.
 */
export async function authenticateRequest(request, verifyFn = verifyIdToken) {
  const authHeader = request.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Missing or invalid Authorization header.' },
        { status: 401 }
      ),
    };
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return {
      errorResponse: NextResponse.json({ error: 'Missing Firebase ID token.' }, { status: 401 }),
    };
  }

  try {
    const decoded = await verifyFn(idToken);
    return {
      user: {
        uid: decoded.uid,
        email: decoded.email || null,
      },
    };
  } catch (err) {
    const status = err.message && err.message.includes('not configured') ? 503 : 401;
    return {
      errorResponse: NextResponse.json(
        { error: err.message || 'Invalid or expired token.' },
        { status }
      ),
    };
  }
}
