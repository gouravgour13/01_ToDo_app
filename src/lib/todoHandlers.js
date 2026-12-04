import { NextResponse } from 'next/server';
import { authenticateRequest } from './authServer';
import { firestoreTodoStore } from '@/store/firestoreTodoStore';
import { validateTitle, parseDeadline, sortTodos } from '@/utils/todoUtils';

function errorToResponse(err) {
  const status = err.message && err.message.includes('not configured') ? 503 : 500;
  return NextResponse.json({ error: err.message || 'Internal server error.' }, { status });
}

export async function handleGetTodos(request, deps = {}) {
  const { verifyFn, todoStore = firestoreTodoStore } = deps;
  const { user, errorResponse } = await authenticateRequest(request, verifyFn);
  if (errorResponse) return errorResponse;

  try {
    const todos = await todoStore.listByUser(user.uid);
    return NextResponse.json({ todos: sortTodos(todos) });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function handleCreateTodo(request, deps = {}) {
  const { verifyFn, todoStore = firestoreTodoStore } = deps;
  const { user, errorResponse } = await authenticateRequest(request, verifyFn);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => ({}));
    const titleResult = validateTitle(body?.title);
    if (titleResult.error) {
      return NextResponse.json({ error: titleResult.error }, { status: 400 });
    }

    const deadlineResult = parseDeadline(body?.deadline);
    if (deadlineResult.error) {
      return NextResponse.json({ error: deadlineResult.error }, { status: 400 });
    }

    const created = await todoStore.create(user.uid, {
      title: titleResult.value,
      deadline: deadlineResult.value,
    });
    return NextResponse.json({ todo: created }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function handleUpdateTodo(request, id, deps = {}) {
  const { verifyFn, todoStore = firestoreTodoStore } = deps;
  const { user, errorResponse } = await authenticateRequest(request, verifyFn);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => ({}));
    const patch = {};

    if (Object.prototype.hasOwnProperty.call(body || {}, 'title')) {
      const titleResult = validateTitle(body.title);
      if (titleResult.error) {
        return NextResponse.json({ error: titleResult.error }, { status: 400 });
      }
      patch.title = titleResult.value;
    }

    if (Object.prototype.hasOwnProperty.call(body || {}, 'completed')) {
      if (typeof body.completed !== 'boolean') {
        return NextResponse.json({ error: 'Completed must be a boolean.' }, { status: 400 });
      }
      patch.completed = body.completed;
    }

    if (Object.prototype.hasOwnProperty.call(body || {}, 'deadline')) {
      const deadlineResult = parseDeadline(body.deadline);
      if (deadlineResult.error) {
        return NextResponse.json({ error: deadlineResult.error }, { status: 400 });
      }
      patch.deadline = deadlineResult.value;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: 'No valid fields provided to update.' }, { status: 400 });
    }

    const updated = await todoStore.update(user.uid, id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Task not found.' }, { status: 404 });
    }
    return NextResponse.json({ todo: updated });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function handleDeleteTodo(request, id, deps = {}) {
  const { verifyFn, todoStore = firestoreTodoStore } = deps;
  const { user, errorResponse } = await authenticateRequest(request, verifyFn);
  if (errorResponse) return errorResponse;

  try {
    const deleted = await todoStore.remove(user.uid, id);
    if (!deleted) {
      return NextResponse.json({ error: 'Task not found.' }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return errorToResponse(err);
  }
}
