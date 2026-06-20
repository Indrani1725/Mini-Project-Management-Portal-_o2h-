import { useState } from 'react';
import axios from 'axios';
import type { Task } from '../App';

const statuses: Task['status'][] = ['Pending', 'In Progress', 'Completed'];

type Props = {
  onTaskCreated: () => void;
};

function TaskForm({ onTaskCreated }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Task['status']>('Pending');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (title.trim().length === 0) {
      setError('Title is required.');
      return;
    }
    if (description.trim().length < 20) {
      setError('Description must be at least 20 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post('/tasks', { title, description, status });
      setTitle('');
      setDescription('');
      setStatus('Pending');
      onTaskCreated();
    } catch (err) {
      setError('Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label>
        Task Title
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter title"
          required
        />
      </label>

      <label>
        Description
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Enter task description"
          rows={5}
          required
        />
      </label>

      <label>
        Status
        <select value={status} onChange={(event) => setStatus(event.target.value as Task['status'])}>
          {statuses.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {statusOption}
            </option>
          ))}
        </select>
      </label>

      {error && <div className="form-error">{error}</div>}
      <button type="submit" disabled={submitting}>
        {submitting ? 'Adding task...' : 'Add Task'}
      </button>
    </form>
  );
}

export default TaskForm;
