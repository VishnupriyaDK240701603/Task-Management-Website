import React, { useState, useEffect } from 'react';

const TaskForm = ({ onClose, onSubmit, extendTask = null, editTask = null }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    const taskData = editTask || extendTask;
    if (taskData) {
      if (editTask) {
        setTitle(taskData.title);
        setDescription(taskData.description || '');
      }
      // Format datetime-local string
      const date = new Date(taskData.deadline);
      // add offset
      date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
      setDeadline(date.toISOString().slice(0, 16));
    }
  }, [extendTask, editTask]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (extendTask) {
      onSubmit({ taskId: extendTask._id, newDeadline: deadline });
    } else if (editTask) {
      onSubmit({ taskId: editTask._id, title, description, deadline });
    } else {
      onSubmit({ title, description, deadline });
    }
  };

  const getTitle = () => {
    if (extendTask) return 'Extend Deadline';
    if (editTask) return 'Edit Task';
    return 'Create New Task';
  };

  const getButtonText = () => {
    if (extendTask) return 'Extend';
    if (editTask) return 'Save Changes';
    return 'Create Task';
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(15, 17, 26, 0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      animation: 'fadeIn 0.2s ease-out forwards',
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        padding: '2.5rem',
        width: '100%',
        maxWidth: '500px',
        animation: 'slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards',
      }}>
        <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem' }} className="text-gradient">
          {getTitle()}
        </h2>
        <form onSubmit={handleSubmit}>
          {!extendTask && (
            <>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Task title"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <textarea
                  className="form-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Task description"
                  rows="3"
                  style={{ resize: 'vertical', minHeight: '80px' }}
                />
              </div>
            </>
          )}
          <div className="form-group">
            <label className="form-label">
              {extendTask ? 'New Deadline' : 'Deadline'}
            </label>
            <input
              type="datetime-local"
              className="form-input"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2.5rem' }}>
            <button type="button" onClick={onClose} style={{
              background: 'transparent',
              color: 'var(--text-muted)',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 500,
              padding: '0.6rem 1.2rem',
              borderRadius: '0.5rem',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {getButtonText()}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
