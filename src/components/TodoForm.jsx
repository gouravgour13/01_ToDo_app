'use client';

import { useState } from 'react';

export default function TodoForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const deadlineIso = deadline ? new Date(deadline).toISOString() : null;
      const ok = await onAdd(title, deadlineIso);
      if (ok) {
        setTitle('');
        setDeadline('');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card add-form" onSubmit={handleSubmit}>
      <div className="add-inputs">
        <input
          type="text"
          maxLength={200}
          required
          placeholder="What needs to be done?"
          aria-label="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="datetime-local"
          aria-label="Task deadline (optional)"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
      </div>
      <button className="btn btn-primary" type="submit" disabled={submitting}>
        Add Task
      </button>
    </form>
  );
}
