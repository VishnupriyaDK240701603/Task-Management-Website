import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import Spinner from '../components/Spinner';

const CalendarView = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tasks');
      setTasks(res.data);
    } catch (error) {
      console.error('Failed to load tasks', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDay(null);
  };

  const handleCompleteTask = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/tasks/${id}`, { status: 'completed' });
      setTasks(prev => prev.map(t => t._id === id ? { ...t, status: 'completed', completedAt: new Date() } : t));
    } catch (error) {
      console.error('Failed to complete task');
    }
  };

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);

  const getTasksForDay = (day) => {
    return tasks.filter(task => {
      const taskDate = new Date(task.deadline);
      return taskDate.getDate() === day &&
             taskDate.getMonth() === currentDate.getMonth() &&
             taskDate.getFullYear() === currentDate.getFullYear();
    });
  };

  const renderCalendar = () => {
    const days = [];
    const today = new Date();

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = today.getDate() === day &&
                      today.getMonth() === currentDate.getMonth() &&
                      today.getFullYear() === currentDate.getFullYear();
      
      const isSelected = selectedDay === day;
      const dayTasks = getTasksForDay(day);

      days.push(
        <div 
          key={day} 
          className={`calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={() => setSelectedDay(day)}
        >
          <span className="day-number">{day}</span>
          <div className="task-indicators">
            {dayTasks.map(t => (
              <div key={t._id} className={`indicator ${t.status}`} />
            ))}
          </div>
        </div>
      );
    }

    return days;
  };

  const selectedTasks = selectedDay ? getTasksForDay(selectedDay) : [];

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }} className="text-gradient">Calendar</h1>
      
      <div className="calendar-container glass-panel">
        <div className="calendar-header">
          <button className="btn-icon" onClick={handlePrevMonth}>
            <ChevronLeft />
          </button>
          <h2>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
          <button className="btn-icon" onClick={handleNextMonth}>
            <ChevronRight />
          </button>
        </div>

        <div className="calendar-grid-header">
          {dayNames.map(day => (
            <div key={day}>{day}</div>
          ))}
        </div>

        <div className="calendar-grid">
          {renderCalendar()}
        </div>
      </div>

      {selectedDay && (
        <div className="selected-day-panel glass-panel" style={{ marginTop: '2rem', animation: 'slideIn 0.3s ease-out' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={20} className="text-gradient"/>
            Tasks for {monthNames[currentDate.getMonth()]} {selectedDay}, {currentDate.getFullYear()}
          </h3>
          
          {selectedTasks.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {selectedTasks.map(task => (
                <div key={task._id} style={{
                  padding: '1rem',
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: '0.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderLeft: `3px solid var(--${task.status === 'completed' ? 'success' : task.status === 'overdue' ? 'danger' : 'primary'})`
                }}>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0', textDecoration: task.status === 'completed' ? 'line-through' : 'none', color: task.status === 'completed' ? 'var(--text-muted)' : 'white' }}>
                      {task.title}
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {new Date(task.deadline).toLocaleDateString([], {weekday: 'short', month: 'short', day: 'numeric'})} at {new Date(task.deadline).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                  </div>
                  {task.status !== 'completed' && (
                     <button 
                       className="btn-icon"
                       style={{ color: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)' }}
                       onClick={() => handleCompleteTask(task._id)}
                     >
                       <Check size={18} />
                     </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No tasks scheduled for this day.</p>
          )}
        </div>
      )}

      <style>{`
        .calendar-container {
          padding: 2rem;
        }
        .calendar-header {
          display: flex;
          justify-content: space-between;
          alignItems: center;
          margin-bottom: 2rem;
        }
        .calendar-header h2 {
          margin: 0;
          font-weight: 500;
        }
        .calendar-grid-header {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          text-align: center;
          font-weight: 500;
          color: var(--text-muted);
          margin-bottom: 1rem;
        }
        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.5rem;
        }
        .calendar-day {
          aspect-ratio: 1;
          background: rgba(255,255,255,0.03);
          border-radius: 0.5rem;
          padding: 0.5rem;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          border: 1px solid transparent;
        }
        .calendar-day:not(.empty):hover {
          background: rgba(255,255,255,0.1);
        }
        .calendar-day.empty {
          background: transparent;
          cursor: default;
        }
        .calendar-day.today {
          border-color: rgba(14, 165, 233, 0.5);
          box-shadow: inset 0 0 10px rgba(14, 165, 233, 0.2);
        }
        .calendar-day.selected {
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.2);
        }
        .day-number {
          font-weight: 500;
          margin-bottom: auto;
        }
        .task-indicators {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          margin-top: 0.5rem;
        }
        .indicator {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
        .indicator.pending { background: var(--primary); }
        .indicator.overdue { background: var(--danger); }
        .indicator.completed { background: var(--success); }
        
        .selected-day-panel {
          padding: 2rem;
        }
      `}</style>
    </div>
  );
};

export default CalendarView;
