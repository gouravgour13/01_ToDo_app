import { handleUpdateTodo, handleDeleteTodo } from '@/lib/todoHandlers';

export async function PATCH(request, { params }) {
  return handleUpdateTodo(request, params.id);
}

export async function DELETE(request, { params }) {
  return handleDeleteTodo(request, params.id);
}
