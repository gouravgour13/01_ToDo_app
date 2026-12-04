const { getFirestore } = require('../config/firebaseAdmin');

function userTasksCollection(uid) {
  return getFirestore().collection('users').doc(uid).collection('tasks');
}

function mapDoc(doc) {
  const data = doc.data();
  return {
    id: doc.id,
    title: data.title,
    completed: Boolean(data.completed),
    deadline: data.deadline || null,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

/**
 * Firestore-backed Todo store scoped per authenticated user (`users/{uid}/tasks`).
 */
const firestoreTodoStore = {
  async listByUser(uid) {
    const snapshot = await userTasksCollection(uid).get();
    return snapshot.docs.map(mapDoc);
  },

  async create(uid, { title, deadline }) {
    const now = new Date().toISOString();
    const docData = {
      title,
      completed: false,
      deadline: deadline || null,
      createdAt: now,
      updatedAt: now,
    };
    const docRef = await userTasksCollection(uid).add(docData);
    return { id: docRef.id, ...docData };
  },

  async update(uid, id, patch) {
    const docRef = userTasksCollection(uid).doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return null;
    }

    const updatedFields = {
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await docRef.update(updatedFields);
    const updatedSnap = await docRef.get();
    return mapDoc(updatedSnap);
  },

  async remove(uid, id) {
    const docRef = userTasksCollection(uid).doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return false;
    }
    await docRef.delete();
    return true;
  },
};

module.exports = { firestoreTodoStore };
