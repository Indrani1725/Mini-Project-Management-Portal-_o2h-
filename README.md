# o2h Full Stack Task Manager

This repository includes a complete full-stack task management portal built to satisfy the o2h Full Stack Developer assessment requirements.

## What is included

- `backend/` - Node.js + Express REST API with SQLite persistence
- `frontend/` - React + Vite UI with task dashboard, add task form, status filter, and dark mode toggle
- API endpoints: `GET /tasks`, `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id`

## Setup

1. Start the backend:
   - `cd backend`
   - `npm install`
   - `npm run dev`

2. Start the frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## How to use

- Open the frontend URL shown by Vite (usually `http://localhost:5173`)
- View tasks, filter by status, create a new task, mark tasks completed, and delete tasks

## Bonus Features

The project also includes bonus enhancements for extra score:

- Search tasks by title or description
- Sort tasks by newest or oldest
- Pagination for task results
- Dashboard statistics for total, pending, in progress, and completed tasks

## Notes

- The backend stores tasks in `backend/tasks.db` using SQLite.
- The database is seeded with sample tasks on first startup, so the UI will show example data immediately.
- The UI includes a loading indicator, empty-state message, validation, responsive layout, and a dark mode toggle.
- Bonus features implemented: task search, sort by date, pagination, and dashboard statistics.
