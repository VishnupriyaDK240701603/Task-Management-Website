import React from 'react';

const TabBar = ({ activeTab, setActiveTab, counts }) => {
  const tabs = [
    { id: 'pending', label: 'Pending', count: counts.pending, color: 'var(--primary)' },
    { id: 'overdue', label: 'Overdue', count: counts.overdue, color: 'var(--danger)' },
    { id: 'completed', label: 'Completed', count: counts.completed, color: 'var(--success)' },
  ];

  return (
    <div className="glass-panel" style={{
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '2rem',
      padding: '0.5rem',
      overflowX: 'auto',
      position: 'relative',
    }}>
      {tabs.map(tab => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              border: 'none',
              background: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
              color: isActive ? 'white' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              minWidth: 'max-content',
              position: 'relative'
            }}
          >
            <span style={{ fontWeight: isActive ? 600 : 500 }}>{tab.label}</span>
            <span style={{
              backgroundColor: isActive ? tab.color : 'rgba(255,255,255,0.1)',
              color: 'white',
              padding: '0.15rem 0.6rem',
              borderRadius: '1rem',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              boxShadow: isActive ? `0 0 15px ${tab.color}80` : 'none',
              transition: 'all 0.3s ease'
            }}>
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default TabBar;
