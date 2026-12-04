'use client';

import { useState } from 'react';

function toLocalDateTimeInputValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function formatDeadline(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function TodoItem({ todo, overdue, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDeadline, setEditDeadline] = useState(toLocalDateTimeInputValue(todo.deadline));
  const [saving, setSaving] = useState(false);

  function startEditing() {
    setEditTitle(todo.title);
    setEditDeadline(toLocalDateTimeInputValue(todo.deadline));
    setIsEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const deadlineIso = editDeadline ? new Date(editDeadline).toISOString() : null;
      const ok = await onUpdate(todo.id, {
        title: editTitle,
        deadline: deadlineIso,
      });
      if (ok) {
        setIsEditing(false);
      }
    } finally {
      setSaving(false);
    }
  }

  const itemClass = [
    'todo-item',
    todo.completed ? 'completed' : '',
    overdue ? 'overdue' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li className={itemClass}>
      {isEditing ? (
        <form className="todo-content" onSubmit={handleSave}>
          <div className="edit-row">
            <input
              type="text"
              required
              maxLength={200}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />
            <input
              type="datetime-local"
              value={editDeadline}
              onChange={(e) => setEditDeadline(e.target.value)}
            />
          </div>
          <div className="edit-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              Save
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsEditing(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="todo-main">
            <input
              type="checkbox"
              className="todo-checkbox"
              checked={todo.completed}
              aria-label={`Mark "${todo.title}" as complete`}
              onChange={() => onToggle(todo)}
            />
            <div className="todo-content">
              <div className="todo-title">{todo.title}</div>
              {todo.deadline && (
                <div className="todo-meta">
                  <span>Due: {formatDeadline(todo.deadline)}</span>
                  {overdue && <span className="badge-overdue">Overdue</span>}
                </div>
              )}
            </div>
          </div>

          <div className="todo-actions">
            <button type="button" className="btn btn-ghost" onClick={startEditing}>
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => onDelete(todo.id)}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}
