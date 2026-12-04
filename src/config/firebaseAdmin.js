const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

let initialized = false;

/**
 * Initializes the Firebase Admin SDK using either a service account JSON file
 * or inline environment variables. Returns null if credentials are not configured yet.
 */
function initFirebaseAdmin() {
  if (initialized) {
    return admin;
  }

  if (admin.apps.length > 0) {
    initialized = true;
    return admin;
  }

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (serviceAccountPath) {
    const resolvedPath = path.resolve(process.cwd(), serviceAccountPath);
    if (fs.existsSync(resolvedPath)) {
      const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      initialized = true;
      return admin;
    }
  }

  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
  if (FIREBASE_PROJECT_ID && FIREBASE_CLIENT_EMAIL && FIREBASE_PRIVATE_KEY) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
    initialized = true;
    return admin;
  }

  return null;
}

function getFirestore() {
  const instance = initFirebaseAdmin();
  if (!instance) {
    throw new Error(
      'Firebase Admin is not configured. Add serviceAccountKey.json or inline credentials in .env.'
    );
  }
  return instance.firestore();
}

async function verifyIdToken(token) {
  const instance = initFirebaseAdmin();
  if (!instance) {
    throw new Error(
      'Firebase Admin is not configured. Add serviceAccountKey.json or inline credentials in .env.'
    );
  }
  return instance.auth().verifyIdToken(token);
}

module.exports = {
  initFirebaseAdmin,
  getFirestore,
  verifyIdToken,
};
