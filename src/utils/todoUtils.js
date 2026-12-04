const MAX_TITLE_LENGTH = 200;

/**
 * Validates and normalizes a task title.
 * Returns { value } on success or { error } on invalid input.
 */
function validateTitle(title) {
  if (typeof title !== 'string') {
    return { error: 'Task title must be a string.' };
  }
  const trimmed = title.trim();
  if (!trimmed) {
    return { error: 'Task title is required.' };
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    return { error: `Task title must be ${MAX_TITLE_LENGTH} characters or fewer.` };
  }
  return { value: trimmed };
}

/**
 * Parses an optional deadline input into an ISO-8601 string or null.
 * Returns { value } on success or { error } on invalid date input.
 */
function parseDeadline(deadline) {
  if (deadline === undefined || deadline === null || deadline === '') {
    return { value: null };
  }
  const parsed = new Date(deadline);
  if (Number.isNaN(parsed.getTime())) {
    return { error: 'Invalid deadline date/time format.' };
  }
  return { value: parsed.toISOString() };
}

/**
 * Returns true if the task is incomplete and its deadline is in the past.
 */
function isOverdue(todo, now = new Date()) {
  if (!todo || todo.completed || !todo.deadline) {
    return false;
  }
  return new Date(todo.deadline).getTime() < now.getTime();
}

/**
 * Sorts tasks: incomplete first, then earliest deadline first,
 * tasks without deadlines after tasks with deadlines, and newest createdAt as tie-breaker.
 */
function sortTodos(todos) {
  return [...todos].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    const aHasDeadline = Boolean(a.deadline);
    const bHasDeadline = Boolean(b.deadline);
    if (aHasDeadline !== bHasDeadline) {
      return aHasDeadline ? -1 : 1;
    }

    if (aHasDeadline && bHasDeadline) {
      const diff = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      if (diff !== 0) {
        return diff;
      }
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

module.exports = {
  MAX_TITLE_LENGTH,
  validateTitle,
  parseDeadline,
  isOverdue,
  sortTodos,
};
