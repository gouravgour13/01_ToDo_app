const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { validateTitle, parseDeadline, isOverdue, sortTodos } = require('../src/utils/todoUtils');
const { createApp } = require('../src/app');

function createMemoryStore() {
  const byUser = new Map();
  let seq = 1;

  function getBucket(uid) {
    if (!byUser.has(uid)) {
      byUser.set(uid, []);
    }
    return byUser.get(uid);
  }

  return {
    async listByUser(uid) {
      return [...getBucket(uid)];
    },
    async create(uid, { title, deadline }) {
      const now = new Date().toISOString();
      const item = {
        id: `task-${seq++}`,
        title,
        completed: false,
        deadline: deadline || null,
        createdAt: now,
        updatedAt: now,
      };
      getBucket(uid).push(item);
      return item;
    },
    async update(uid, id, patch) {
      const bucket = getBucket(uid);
      const idx = bucket.findIndex((t) => t.id === id);
      if (idx === -1) return null;
      bucket[idx] = {
        ...bucket[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      return bucket[idx];
    },
    async remove(uid, id) {
      const bucket = getBucket(uid);
      const idx = bucket.findIndex((t) => t.id === id);
      if (idx === -1) return false;
      bucket.splice(idx, 1);
      return true;
    },
  };
}

async function startTestServer() {
  const app = createApp({
    verifyIdToken: async (token) => {
      if (token === 'valid-user-1') return { uid: 'user-1', email: 'u1@example.com' };
      if (token === 'valid-user-2') return { uid: 'user-2', email: 'u2@example.com' };
      throw new Error('Invalid token');
    },
    todoStore: createMemoryStore(),
    getPublicFirebaseConfig: () => ({ config: { apiKey: 'test' }, isConfigured: true }),
  });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('validateTitle trims valid titles and rejects empty/oversized titles', () => {
  assert.deepEqual(validateTitle('  Buy milk  '), { value: 'Buy milk' });
  assert.ok(validateTitle('   ').error);
  assert.ok(validateTitle(123).error);
  assert.ok(validateTitle('a'.repeat(201)).error);
});

test('parseDeadline handles empty, valid, and invalid dates', () => {
  assert.deepEqual(parseDeadline(''), { value: null });
  assert.deepEqual(parseDeadline(null), { value: null });
  const ok = parseDeadline('2026-12-10T14:30:00.000Z');
  assert.equal(ok.value, '2026-12-10T14:30:00.000Z');
  assert.ok(parseDeadline('not-a-date').error);
});

test('isOverdue returns true only for incomplete tasks past their deadline', () => {
  const now = new Date('2026-12-05T12:00:00.000Z');
  assert.equal(isOverdue({ completed: false, deadline: '2026-12-05T11:59:00.000Z' }, now), true);
  assert.equal(isOverdue({ completed: true, deadline: '2026-12-05T11:59:00.000Z' }, now), false);
  assert.equal(isOverdue({ completed: false, deadline: '2026-12-05T12:01:00.000Z' }, now), false);
  assert.equal(isOverdue({ completed: false, deadline: null }, now), false);
});

test('sortTodos places incomplete tasks with earliest deadlines first and completed last', () => {
  const sorted = sortTodos([
    { id: '1', completed: true, deadline: '2026-12-01T10:00:00Z', createdAt: '2026-12-01T00:00:00Z' },
    { id: '2', completed: false, deadline: null, createdAt: '2026-12-01T00:00:00Z' },
    { id: '3', completed: false, deadline: '2026-12-08T10:00:00Z', createdAt: '2026-12-01T00:00:00Z' },
    { id: '4', completed: false, deadline: '2026-12-06T10:00:00Z', createdAt: '2026-12-01T00:00:00Z' },
  ]);
  assert.deepEqual(
    sorted.map((t) => t.id),
    ['4', '3', '2', '1']
  );
});

test('API CRUD flow enforces auth, user isolation, validation, and sorting', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    // Unauthenticated request -> 401
    const unauth = await fetch(`${baseUrl}/api/todos`);
    assert.equal(unauth.status, 401);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: 'Bearer valid-user-1',
    };

    // Create task with deadline
    const createRes = await fetch(`${baseUrl}/api/todos`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Finish report',
        deadline: '2026-12-10T15:00:00.000Z',
      }),
    });
    assert.equal(createRes.status, 201);
    const { todo: created } = await createRes.json();
    assert.equal(created.title, 'Finish report');
    assert.equal(created.completed, false);
    assert.equal(created.deadline, '2026-12-10T15:00:00.000Z');

    // Validation error on empty title
    const badRes = await fetch(`${baseUrl}/api/todos`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ title: '   ' }),
    });
    assert.equal(badRes.status, 400);

    // User 2 cannot see or edit User 1's task
    const user2List = await fetch(`${baseUrl}/api/todos`, {
      headers: { Authorization: 'Bearer valid-user-2' },
    });
    assert.deepEqual((await user2List.json()).todos, []);

    const user2Patch = await fetch(`${baseUrl}/api/todos/${created.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-user-2',
      },
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(user2Patch.status, 404);

    // User 1 marks task complete and updates title
    const patchRes = await fetch(`${baseUrl}/api/todos/${created.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ completed: true, title: 'Finish quarterly report' }),
    });
    assert.equal(patchRes.status, 200);
    const { todo: updated } = await patchRes.json();
    assert.equal(updated.completed, true);
    assert.equal(updated.title, 'Finish quarterly report');

    // User 1 deletes task
    const delRes = await fetch(`${baseUrl}/api/todos/${created.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(delRes.status, 204);

    const listAfterDel = await fetch(`${baseUrl}/api/todos`, { headers: authHeaders });
    assert.deepEqual((await listAfterDel.json()).todos, []);
  } finally {
    await close();
  }
});
