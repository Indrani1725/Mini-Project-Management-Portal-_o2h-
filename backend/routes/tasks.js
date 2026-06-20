const express = require('express');
const db = require('../db');
const router = express.Router();

const allowedStatuses = ['Pending', 'In Progress', 'Completed'];

router.get('/', (req, res) => {
  const query = 'SELECT * FROM tasks ORDER BY created_at DESC';
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch tasks' });
    }
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { title, description, status } = req.body;
  if (!title || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (!description || description.trim().length < 20) {
    return res.status(400).json({ error: 'Description must be at least 20 characters' });
  }
  const normalizedStatus = allowedStatuses.includes(status) ? status : 'Pending';
  const createdAt = new Date().toISOString();

  const query = 'INSERT INTO tasks (title, description, status, created_at) VALUES (?, ?, ?, ?)';
  db.run(query, [title.trim(), description.trim(), normalizedStatus, createdAt], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to create task' });
    }
    db.get('SELECT * FROM tasks WHERE id = ?', [this.lastID], (getErr, row) => {
      if (getErr) {
        return res.status(500).json({ error: 'Failed to retrieve created task' });
      }
      res.status(201).json(row);
    });
  });
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status provided' });
  }

  const query = 'UPDATE tasks SET status = ? WHERE id = ?';
  db.run(query, [status, id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to update task' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    db.get('SELECT * FROM tasks WHERE id = ?', [id], (getErr, row) => {
      if (getErr) {
        return res.status(500).json({ error: 'Failed to retrieve task' });
      }
      res.json(row);
    });
  });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM tasks WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete task' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.status(204).send();
  });
});

module.exports = router;
