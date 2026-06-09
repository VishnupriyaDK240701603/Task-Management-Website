import React, { useState, useEffect } from 'react';
import { Check, Clock, Trash2, Calendar, Edit2 } from 'lucide-react';

const TaskCard = ({ task, onComplete, onExtend, onDelete, onEdit }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const isOverdue = task.status === 'overdue';
  const isCompleted = task.status === 'completed';

  useEffect(() => {
    if (isCompleted) {
      setTimeLeft('Completed');
      return;
    }

    const calculateTimeLeft = () => {
      const now = new Date();
      const deadline = new Date(task.deadline);
      const diff = deadline - now;

      if (diff <= 0 && !isOverdue) {
        return 'Calculating...';
      }

      if (diff <= 0) {
        return 'Deadline passed';
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);

      if (days > 0) return `${days}d ${hours}h left`;
      if (hours > 0) return `${hours}h ${minutes}m left`;
      return `${minutes}m left`;
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 60000); // update every minute

    return () => clearInterval(timer);
  }, [task.deadline, task.status, isOverdue, isCompleted]);

  const cardStyle = {
    marginBottom: '1rem',
    position: 'relative',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    animation: 'slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
    padding: '1.5rem',
  };

  if (isOverdue) {
    cardStyle.borderLeft = '4px solid var(--danger)';
  } else if (isCompleted) {
    cardStyle.borderLeft = '4px solid var(--success)';
    cardStyle.opacity = 0.7;
  } else {
    cardStyle.borderLeft = '4px solid var(--primary)';
  }

  return (
    <div style={cardStyle} className="glass-panel task-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div style={{ flex: 1, paddingRight: '1rem' }}>
          <h3 style={{ 
            margin: '0 0 0.5rem 0', 
            color: isCompleted ? 'var(--text-muted)' : 'white', 
            textDecoration: isCompleted ? 'line-through' : 'none',
            fontSize: '1.125rem'
          }}>
            {task.title}
          </h3>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.5 }}>
            {task.description}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {task.extendedDeadline && (
            <span style={{
              backgroundColor: 'rgba(245, 158, 11, 0.2)',
              color: 'var(--warning)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              padding: '0.2rem 0.6rem',
              borderRadius: '1rem',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}>
              Extended
            </span>
          )}
          {isCompleted && (
            <div style={{ 
              backgroundColor: 'rgba(16, 185, 129, 0.2)', 
              padding: '0.5rem', 
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--success)',
              boxShadow: 'var(--glow-success)'
            }}>
              <Check size={18} />
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: 'var(--glass-border)' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem', 
          color: isOverdue ? 'var(--danger)' : isCompleted ? 'var(--success)' : 'var(--primary)',
          fontSize: '0.875rem',
          fontWeight: 500,
          background: 'rgba(0,0,0,0.2)',
          padding: '0.4rem 0.8rem',
          borderRadius: '0.5rem'
        }}>
          <Clock size={16} />
          {timeLeft}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {task.status !== 'completed' && (
            <>
              <button 
                onClick={() => onComplete(task._id)} 
                className="btn-icon" 
                title="Mark Complete"
                style={{ color: 'var(--success)' }}
              >
                <Check size={18} />
              </button>
              <button 
                onClick={() => onEdit(task)} 
                className="btn-icon" 
                title="Edit Task"
                style={{ color: 'var(--primary)' }}
              >
                <Edit2 size={18} />
              </button>
              <button 
                onClick={() => onExtend(task)} 
                className="btn-icon" 
                title="Extend Deadline"
                style={{ color: 'var(--warning)' }}
              >
                <Calendar size={18} />
              </button>
            </>
          )}
          <button 
            onClick={() => onDelete(task._id)} 
            className="btn-icon" 
            title="Delete Task"
            style={{ color: 'var(--danger)' }}
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      <style>{`
        .task-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.4);
          border-color: rgba(255,255,255,0.2);
        }
      `}</style>
    </div>
  );
};

export default TaskCard;
