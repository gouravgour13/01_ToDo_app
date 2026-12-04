const test = require('node:test');
const assert = require('node:assert/strict');

const { validateTitle, parseDeadline, isOverdue, sortTodos } = require('../src/utils/todoUtils');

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
