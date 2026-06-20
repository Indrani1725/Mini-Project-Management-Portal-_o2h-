import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';

export type Task = {
  id: number;
  title: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  created_at: string;
};

const statuses = ['All', 'Pending', 'In Progress', 'Completed'] as const;

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<typeof statuses[number]>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'Newest' | 'Oldest'>('Newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [darkMode, setDarkMode] = useState(false);
  const tasksPerPage = 5;
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Tasks' | 'Add'>('Dashboard');

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await axios.get<Task[]>('/tasks');
        setTasks(response.data);
      } catch (err) {
        setError('Unable to load tasks.');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const filteredTasks = useMemo(() => {
    let result = tasks;
    if (filter !== 'All') {
      result = result.filter((task) => task.status === filter);
    }
    if (searchTerm.trim().length > 0) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(lower) || task.description.toLowerCase().includes(lower)
      );
    }
    result = [...result].sort((a, b) =>
      sortOrder === 'Newest'
        ? b.created_at.localeCompare(a.created_at)
        : a.created_at.localeCompare(b.created_at)
    );
    return result;
  }, [filter, searchTerm, sortOrder, tasks]);

  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((task) => task.status === 'Pending').length;
  const completedTasks = tasks.filter((task) => task.status === 'Completed').length;
  const inProgressTasks = tasks.filter((task) => task.status === 'In Progress').length;
  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / tasksPerPage));
  const pagedTasks = filteredTasks.slice((currentPage - 1) * tasksPerPage, currentPage * tasksPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, searchTerm, sortOrder, tasks]);

  const refreshTasks = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get<Task[]>('/tasks');
      setTasks(response.data);
    } catch {
      setError('Unable to refresh tasks.');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskCreated = async () => {
    await refreshTasks();
  };

  const handleStatusChange = async (id: number, status: Task['status']) => {
    setLoading(true);
    setError('');
    try {
      await axios.put(`/tasks/${id}`, { status });
      await refreshTasks();
    } catch {
      setError('Unable to update task status.');
      setLoading(false);
    }
  };

  const handleDeleteTask = async (id: number) => {
    setLoading(true);
    setError('');
    try {
      await axios.delete(`/tasks/${id}`);
      await refreshTasks();
    } catch {
      setError('Unable to delete task.');
      setLoading(false);
    }
  };

  return (
    <div className={darkMode ? 'app dark' : 'app'}>
      <header className="app-header">
        <div>
          <h1>Task Manager</h1>
          <p>Manage your project tasks with status filtering and quick actions.</p>
        </div>
        <button className="toggle-button" onClick={() => setDarkMode((prev) => !prev)}>
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
      </header>

      <main>
        <section className="controls">
          <div className="tabs">
            <button className={`tab-button ${activeTab === 'Dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('Dashboard')}>
              Dashboard
            </button>
            <button className={`tab-button ${activeTab === 'Tasks' ? 'active' : ''}`} onClick={() => setActiveTab('Tasks')}>
              Tasks
            </button>
            <button className={`tab-button ${activeTab === 'Add' ? 'active' : ''}`} onClick={() => setActiveTab('Add')}>
              Add Task
            </button>
          </div>
        </section>

        {activeTab === 'Dashboard' && (
          <div className="dashboard-summary-wrap">
            <div className="dashboard-card dashboard-summary">
              <h2>Dashboard Statistics</h2>
              <div className="stats-grid">
                <div>
                  <strong>{totalTasks}</strong>
                  <p>Total Tasks</p>
                </div>
                <div>
                  <strong>{pendingTasks}</strong>
                  <p>Pending</p>
                </div>
                <div>
                  <strong>{inProgressTasks}</strong>
                  <p>In Progress</p>
                </div>
                <div>
                  <strong>{completedTasks}</strong>
                  <p>Completed</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Tasks' && (
          <section className="dashboard">
            <div className="dashboard-card">
              <h2>Task Dashboard</h2>
              <div className="controls-inline">
                <div className="status-filter">
                  <label htmlFor="filter">Filter Status:</label>
                  <select id="filter" value={filter} onChange={(event) => setFilter(event.target.value as typeof statuses[number])}>
                    {statuses.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="search-sort-group">
                  <label>
                    Search Tasks
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Search by title or description"
                    />
                  </label>
                  <label>
                    Sort by Date
                    <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as 'Newest' | 'Oldest')}>
                      <option value="Newest">Newest First</option>
                      <option value="Oldest">Oldest First</option>
                    </select>
                  </label>
                </div>
              </div>

              {loading && <div className="loading">Loading tasks...</div>}
              {error && <div className="error-message">{error}</div>}
              {!loading && filteredTasks.length === 0 && <div className="empty-state">No tasks available.</div>}
              <TaskList tasks={pagedTasks} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} />
              <div className="pagination">
                <button onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))} disabled={currentPage === 1}>
                  Previous
                </button>
                <span>
                  Page {currentPage} of {totalPages}
                </span>
                <button onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages}>
                  Next
                </button>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'Add' && (
          <section className="dashboard">
            <div className="dashboard-card">
              <h2>Add New Task</h2>
              <TaskForm onTaskCreated={handleTaskCreated} />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
