import { handleGetTodos, handleCreateTodo } from '@/lib/todoHandlers';

export async function GET(request) {
  return handleGetTodos(request);
}

export async function POST(request) {
  return handleCreateTodo(request);
}
