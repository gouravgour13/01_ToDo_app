'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import AuthCard from './AuthCard';
import TodoForm from './TodoForm';
import TodoFilters from './TodoFilters';
import TodoItem from './TodoItem';

function isTodoOverdue(todo) {
  return Boolean(!todo.completed && todo.deadline && new Date(todo.deadline) < new Date());
}

export default function TodoApp() {
  const { user, loading, isConfigured, configError, signOutUser, getIdToken } = useAuth();
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  const apiFetch = useCallback(
    async (path, options = {}) => {
      const token = await getIdToken();
      const response = await fetch(path, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });

      if (response.status === 204) {
        return null;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      return data;
    },
    [getIdToken]
  );

  const loadTodos = useCallback(async () => {
    setError('');
    try {
      const data = await apiFetch('/api/todos');
      setTodos(data.todos || []);
    } catch (err) {
      setError(err.message);
    }
  }, [apiFetch]);

  useEffect(() => {
    if (user) {
      loadTodos();
    } else {
      setTodos([]);
    }
  }, [user, loadTodos]);

  async function handleAdd(title, deadline) {
    setError('');
    try {
      await apiFetch('/api/todos', {
        method: 'POST',
        body: JSON.stringify({ title, deadline }),
      });
      await loadTodos();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleToggle(todo) {
    setError('');
    try {
      await apiFetch(`/api/todos/${encodeURIComponent(todo.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !todo.completed }),
      });
      await loadTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(id, patch) {
    setError('');
    try {
      await apiFetch(`/api/todos/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await loadTodos();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await apiFetch(`/api/todos/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      await loadTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  const counts = useMemo(() => {
    const all = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = all - completed;
    const overdue = todos.filter(isTodoOverdue).length;
    return { all, active, completed, overdue };
  }, [todos]);

  const visibleTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter((t) => !t.completed);
      case 'completed':
        return todos.filter((t) => t.completed);
      case 'overdue':
        return todos.filter(isTodoOverdue);
      default:
        return todos;
    }
  }, [todos, filter]);

  const displayError = error || configError;

  return (
    <main className="container">
      <header className="app-header">
        <div>
          <h1>My Tasks</h1>
          <p className="subtitle">Stay on top of your deadlines</p>
        </div>
        {user && (
          <div className="user-bar">
            <span className="user-email">{user.email || user.displayName || 'Signed in'}</span>
            <button className="btn btn-secondary" type="button" onClick={signOutUser}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {!isConfigured && (
        <div className="banner banner-warning">
          <strong>Firebase not configured yet.</strong> Add your Firebase Web &amp; Admin
          credentials to <code>.env</code> (see <code>README.md</code>) and restart the server.
        </div>
      )}

      {displayError && (
        <div className="banner banner-error" role="alert">
          {displayError}
        </div>
      )}

      {loading ? (
        <p className="empty-state">Loading...</p>
      ) : !user ? (
        <AuthCard onError={setError} />
      ) : (
        <section>
          <TodoForm onAdd={handleAdd} />
          <TodoFilters activeFilter={filter} counts={counts} onChange={setFilter} />

          {visibleTodos.length === 0 ? (
            <p className="empty-state">No tasks in this view.</p>
          ) : (
            <ul className="todo-list" aria-live="polite">
              {visibleTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  overdue={isTodoOverdue(todo)}
                  onToggle={handleToggle}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
