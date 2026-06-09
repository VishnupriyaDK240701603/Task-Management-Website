import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import Spinner from '../components/Spinner';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/tasks/stats');
        setStats(res.data);
      } catch (error) {
        console.error('Failed to load stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Spinner />;
  if (!stats) return <p className="text-center text-muted mt-4">Failed to load analytics</p>;

  // Donut chart logic
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  
  const total = stats.total || 1; // avoid division by zero
  const pendingPct = (stats.pending / total) * 100;
  const completedPct = (stats.completed / total) * 100;
  
  const pendingStroke = (pendingPct / 100) * circumference;
  const completedStroke = (completedPct / 100) * circumference;
  const overdueStroke = ((stats.overdue / total) * 100) * circumference;

  const pendingOffset = circumference;
  const completedOffset = circumference - pendingStroke;
  const overdueOffset = circumference - pendingStroke - completedStroke;

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }} className="text-gradient">Analytics Overview</h1>

      {/* Stats Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatCard title="Total Tasks" value={stats.total} icon={<Target size={24} color="var(--primary)" />} />
        <StatCard title="Completed" value={stats.completed} subValue={`${stats.completionRate}%`} icon={<CheckCircle2 size={24} color="var(--success)" />} />
        <StatCard title="Pending" value={stats.pending} icon={<Clock size={24} color="var(--warning)" />} />
        <StatCard title="Overdue" value={stats.overdue} icon={<AlertCircle size={24} color="var(--danger)" />} isDanger={stats.overdue > 0} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        
        {/* Task Distribution (Donut Chart) */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ marginBottom: '1.5rem', alignSelf: 'flex-start' }}>Task Distribution</h3>
          
          <div style={{ position: 'relative', width: '200px', height: '200px' }}>
            <svg width="200" height="200" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
              {/* Background circle */}
              <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" />
              
              {/* Pending */}
              <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--primary)" strokeWidth="12"
                strokeDasharray={`${pendingStroke} ${circumference}`}
                strokeDashoffset={pendingOffset}
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} />
                
              {/* Completed */}
              <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--success)" strokeWidth="12"
                strokeDasharray={`${completedStroke} ${circumference}`}
                strokeDashoffset={completedOffset}
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} />
                
              {/* Overdue */}
              <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--danger)" strokeWidth="12"
                strokeDasharray={`${overdueStroke} ${circumference}`}
                strokeDashoffset={overdueOffset}
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} />
            </svg>
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexDirection: 'column'
            }}>
              <span style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.total}</span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Tasks</span>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--success)' }}></div> Completed</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--primary)' }}></div> Pending</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--danger)' }}></div> Overdue</div>
          </div>
        </div>

        {/* 7-Day Activity (Bar Chart) */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Completions (Last 7 Days)</h3>
          
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', height: '200px', paddingBottom: '2rem', position: 'relative' }}>
            {/* Grid lines */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: '2rem', height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: '50%', height: '1px', background: 'rgba(255,255,255,0.05)' }}></div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '1px', background: 'rgba(255,255,255,0.05)' }}></div>

            {/* Bars */}
            {stats.dailyCompleted.map((day, idx) => {
              const maxCount = Math.max(...stats.dailyCompleted.map(d => d.count), 5);
              const heightPct = (day.count / maxCount) * 100;
              
              return (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1 }}>
                  <div style={{ 
                    width: '100%', 
                    maxWidth: '40px',
                    height: `${heightPct}%`, 
                    background: 'linear-gradient(to top, rgba(16, 185, 129, 0.2), var(--success))',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 1s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative'
                  }}>
                    {day.count > 0 && (
                      <span style={{ position: 'absolute', top: '-25px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.875rem', fontWeight: 'bold' }}>
                        {day.count}
                      </span>
                    )}
                  </div>
                  <span style={{ position: 'absolute', bottom: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{day.day}</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

const StatCard = ({ title, value, subValue, icon, isDanger }) => (
  <div className="glass-panel" style={{ 
    padding: '1.5rem', 
    display: 'flex', 
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
    animation: 'slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards'
  }}>
    {isDanger && (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'var(--danger)', animation: 'pulse-ring 2s infinite' }}></div>
    )}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
      <h4 style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.875rem' }}>{title}</h4>
      <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '0.5rem' }}>
        {icon}
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
      <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: isDanger ? 'var(--danger)' : 'white' }}>{value}</span>
      {subValue && <span style={{ color: 'var(--success)', fontWeight: 500 }}>{subValue}</span>}
    </div>
  </div>
);

export default Analytics;
