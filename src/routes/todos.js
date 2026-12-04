const express = require('express');
const { validateTitle, parseDeadline, sortTodos } = require('../utils/todoUtils');

/**
 * Creates the Express router for `/api/todos`.
 * All routes expect `req.user.uid` to be populated by auth middleware.
 */
function createTodosRouter(todoStore) {
  const router = express.Router();

  // GET /api/todos - list all tasks for the signed-in user, sorted by deadline
  router.get('/', async (req, res, next) => {
    try {
      const todos = await todoStore.listByUser(req.user.uid);
      res.json({ todos: sortTodos(todos) });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/todos - create a new task
  router.post('/', async (req, res, next) => {
    try {
      const titleResult = validateTitle(req.body?.title);
      if (titleResult.error) {
        return res.status(400).json({ error: titleResult.error });
      }

      const deadlineResult = parseDeadline(req.body?.deadline);
      if (deadlineResult.error) {
        return res.status(400).json({ error: deadlineResult.error });
      }

      const created = await todoStore.create(req.user.uid, {
        title: titleResult.value,
        deadline: deadlineResult.value,
      });

      return res.status(201).json({ todo: created });
    } catch (err) {
      return next(err);
    }
  });

  // PATCH /api/todos/:id - update title, completed status, and/or deadline
  router.patch('/:id', async (req, res, next) => {
    try {
      const patch = {};

      if (Object.prototype.hasOwnProperty.call(req.body || {}, 'title')) {
        const titleResult = validateTitle(req.body.title);
        if (titleResult.error) {
          return res.status(400).json({ error: titleResult.error });
        }
        patch.title = titleResult.value;
      }

      if (Object.prototype.hasOwnProperty.call(req.body || {}, 'completed')) {
        if (typeof req.body.completed !== 'boolean') {
          return res.status(400).json({ error: 'Completed must be a boolean.' });
        }
        patch.completed = req.body.completed;
      }

      if (Object.prototype.hasOwnProperty.call(req.body || {}, 'deadline')) {
        const deadlineResult = parseDeadline(req.body.deadline);
        if (deadlineResult.error) {
          return res.status(400).json({ error: deadlineResult.error });
        }
        patch.deadline = deadlineResult.value;
      }

      if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'No valid fields provided to update.' });
      }

      const updated = await todoStore.update(req.user.uid, req.params.id, patch);
      if (!updated) {
        return res.status(404).json({ error: 'Task not found.' });
      }

      return res.json({ todo: updated });
    } catch (err) {
      return next(err);
    }
  });

  // DELETE /api/todos/:id - delete a task
  router.delete('/:id', async (req, res, next) => {
    try {
      const deleted = await todoStore.remove(req.user.uid, req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Task not found.' });
      }
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createTodosRouter };
