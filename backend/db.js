const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'tasks.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `, () => {
    db.get('SELECT COUNT(*) AS count FROM tasks', (countErr, row) => {
      if (countErr) {
        console.error('Failed to count tasks:', countErr);
        return;
      }
      if (row.count === 0) {
        const sampleTasks = [
          {
            title: 'Build Login Page',
            description: 'Create a responsive login page with validation and error handling.',
            status: 'Pending',
          },
          {
            title: 'Create Dashboard View',
            description: 'Implement the dashboard page to display tasks and filter by status.',
            status: 'In Progress',
          },
          {
            title: 'Add API Integration',
            description: 'Connect the frontend to backend task APIs using Axios requests.',
            status: 'Completed',
          },
        ];

        const insertQuery = 'INSERT INTO tasks (title, description, status, created_at) VALUES (?, ?, ?, ?)';
        const baseTime = new Date();
        sampleTasks.forEach((task, index) => {
          const taskTime = new Date(baseTime.getTime() + index * 60000).toISOString();
          db.run(insertQuery, [task.title, task.description, task.status, taskTime]);
        });
      }
    });
  });
});

module.exports = db;
