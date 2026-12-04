const path = require('path');
const express = require('express');
const { verifyIdToken } = require('./config/firebaseAdmin');
const { createAuthMiddleware } = require('./middleware/auth');
const { createTodosRouter } = require('./routes/todos');
const { firestoreTodoStore } = require('./store/firestoreTodoStore');

function getPublicFirebaseConfig() {
  const config = {
    apiKey: process.env.FIREBASE_WEB_API_KEY || '',
    authDomain: process.env.FIREBASE_WEB_AUTH_DOMAIN || '',
    projectId: process.env.FIREBASE_WEB_PROJECT_ID || '',
    storageBucket: process.env.FIREBASE_WEB_STORAGE_BUCKET || '',
    messagingSenderId: process.env.FIREBASE_WEB_MESSAGING_SENDER_ID || '',
    appId: process.env.FIREBASE_WEB_APP_ID || '',
  };

  const isConfigured = Boolean(
    config.apiKey &&
      config.authDomain &&
      config.projectId &&
      !config.apiKey.startsWith('your-')
  );

  return { config, isConfigured };
}

/**
 * Builds the Express application with injectable dependencies for testing.
 */
function createApp(options = {}) {
  const verifyTokenFn = options.verifyIdToken || verifyIdToken;
  const todoStore = options.todoStore || firestoreTodoStore;
  const getConfigFn = options.getPublicFirebaseConfig || getPublicFirebaseConfig;

  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/config', (_req, res) => {
    const { config, isConfigured } = getConfigFn();
    res.json({ firebase: config, isConfigured });
  });

  const requireAuth = createAuthMiddleware(verifyTokenFn);
  app.use('/api/todos', requireAuth, createTodosRouter(todoStore));

  // Central error handler
  app.use((err, _req, res, _next) => {
    const status = err.message && err.message.includes('not configured') ? 503 : 500;
    res.status(status).json({ error: err.message || 'Internal server error.' });
  });

  return app;
}

module.exports = { createApp, getPublicFirebaseConfig };
