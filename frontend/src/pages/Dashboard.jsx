import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { socket } from '../socket';
import { useToast } from '../hooks/useToast';
import TabBar from '../components/TabBar';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';
import { Plus } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [extendingTask, setExtendingTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toasts, addToast } = useToast();

  useEffect(() => {
    // Connect to socket and join room
    socket.connect();
    socket.emit('joinRoom', user.id);

    // Initial fetch
    fetchTasks();

    // Socket event listeners
    const handleTaskCreated = (task) => {
      setTasks(prev => [task, ...prev]);
      addToast('New task added', 'success');
    };

    const handleTaskUpdated = (updatedTask) => {
      setTasks(prev => prev.map(t => t._id === updatedTask._id ? updatedTask : t));
    };

    const handleTaskDeleted = (taskId) => {
      setTasks(prev => prev.filter(t => t._id !== taskId));
    };

    const handleTaskOverdue = (overdueTask) => {
      setTasks(prev => prev.map(t => t._id === overdueTask._id ? overdueTask : t));
      addToast(`Task "${overdueTask.title}" is now overdue!`, 'error');
    };

    socket.on('taskCreated', handleTaskCreated);
    socket.on('taskUpdated', handleTaskUpdated);
    socket.on('taskDeleted', handleTaskDeleted);
    socket.on('taskOverdue', handleTaskOverdue);

    return () => {
      socket.off('taskCreated', handleTaskCreated);
      socket.off('taskUpdated', handleTaskUpdated);
      socket.off('taskDeleted', handleTaskDeleted);
      socket.off('taskOverdue', handleTaskOverdue);
    };
  }, [user.id, addToast]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/tasks');
      setTasks(res.data);
    } catch (error) {
      addToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrEditTask = async (taskData) => {
    try {
      if (taskData.taskId) {
        // Edit existing
        const { taskId, ...updateData } = taskData;
        await axios.put(`http://localhost:5000/api/tasks/${taskId}`, updateData);
        setEditingTask(null);
        addToast('Task updated successfully', 'success');
      } else {
        // Create new
        await axios.post('http://localhost:5000/api/tasks', taskData);
        setIsFormOpen(false);
      }
    } catch (error) {
      addToast(error.response?.data?.error || 'Failed to save task', 'error');
    }
  };

  const handleComplete = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/tasks/${id}`, { status: 'completed' });
      addToast('Task marked as completed', 'success');
    } catch (error) {
      addToast('Failed to update task', 'error');
    }
  };

  const handleExtend = async ({ taskId, newDeadline }) => {
    try {
      await axios.put(`http://localhost:5000/api/tasks/${taskId}/extend`, { newDeadline });
      setExtendingTask(null);
      addToast('Deadline extended', 'success');
    } catch (error) {
      addToast(error.response?.data?.error || 'Failed to extend deadline', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`);
      addToast('Task deleted', 'info');
    } catch (error) {
      addToast('Failed to delete task', 'error');
    }
  };

  const filteredTasks = tasks.filter(task => task.status === activeTab);
  
  const counts = {
    pending: tasks.filter(t => t.status === 'pending').length,
    overdue: tasks.filter(t => t.status === 'overdue').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <div>
          <h1 style={{ margin: '0 0 0.5rem 0' }} className="text-gradient">
            My Tasks
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Manage and track your daily goals
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsFormOpen(true)}>
          <Plus size={18} style={{ marginRight: '0.5rem' }} /> New Task
        </button>
      </header>

      <TabBar activeTab={activeTab} setActiveTab={setActiveTab} counts={counts} />

      {loading ? (
        <Spinner />
      ) : filteredTasks.length > 0 ? (
        <div>
          {filteredTasks.map(task => (
            <TaskCard
              key={task._id}
              task={task}
              onComplete={handleComplete}
              onExtend={() => setExtendingTask(task)}
              onEdit={() => setEditingTask(task)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="glass-panel" style={{
          textAlign: 'center',
          padding: '4rem 2rem',
          color: 'var(--text-muted)'
        }}>
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem auto'
          }}>
            <Plus size={32} opacity={0.5} />
          </div>
          <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>No {activeTab} tasks</h3>
          <p>You have no {activeTab} tasks at the moment.</p>
          {activeTab === 'pending' && (
            <button className="btn btn-primary mt-4" onClick={() => setIsFormOpen(true)}>
              Create one now
            </button>
          )}
        </div>
      )}

      {isFormOpen && (
        <TaskForm
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleCreateOrEditTask}
        />
      )}

      {extendingTask && (
        <TaskForm
          onClose={() => setExtendingTask(null)}
          onSubmit={handleExtend}
          extendTask={extendingTask}
        />
      )}

      {editingTask && (
        <TaskForm
          onClose={() => setEditingTask(null)}
          onSubmit={handleCreateOrEditTask}
          editTask={editingTask}
        />
      )}

      <Toast toasts={toasts} />
    </div>
  );
};

export default Dashboard;
