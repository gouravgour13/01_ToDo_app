/**
 * Creates Express middleware that verifies Firebase ID tokens from
 * the `Authorization: Bearer <token>` header and attaches `req.user`.
 */
function createAuthMiddleware(verifyTokenFn) {
  return async function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      return res.status(401).json({ error: 'Missing Firebase ID token.' });
    }

    try {
      const decoded = await verifyTokenFn(idToken);
      req.user = {
        uid: decoded.uid,
        email: decoded.email || null,
      };
      return next();
    } catch (err) {
      const status = err.message && err.message.includes('not configured') ? 503 : 401;
      return res.status(status).json({ error: err.message || 'Invalid or expired token.' });
    }
  };
}

module.exports = { createAuthMiddleware };
