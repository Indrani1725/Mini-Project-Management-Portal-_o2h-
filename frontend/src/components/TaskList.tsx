import type { Task } from '../App';

type Props = {
  tasks: Task[];
  onStatusChange: (id: number, status: Task['status']) => void;
  onDelete: (id: number) => void;
};

function TaskList({ tasks, onStatusChange, onDelete }: Props) {
  if (tasks.length === 0) {
    return null;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <article key={task.id} className="task-card">
          <div className="task-header">
            <h3>{task.title}</h3>
            <span className={`status-pill status-${task.status.replace(' ', '-').toLowerCase()}`}>
              {task.status}
            </span>
          </div>
          <p>{task.description}</p>
          <p className="task-meta">Created: {new Date(task.created_at).toLocaleString()}</p>
          <div className="task-actions">
            <label>
              Status
              <select value={task.status} onChange={(event) => onStatusChange(task.id, event.target.value as Task['status'])}>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>
            <button className="delete-button" onClick={() => onDelete(task.id)}>
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

export default TaskList;
