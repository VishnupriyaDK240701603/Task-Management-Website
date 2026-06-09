import React from 'react';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

const Toast = ({ toasts }) => {
  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px'
    }}>
      {toasts.map((toast) => (
        <div key={toast.id} className="glass-panel" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 20px',
          color: 'var(--text-main)',
          borderLeft: `4px solid ${
            toast.type === 'success' ? 'var(--success)' : 
            toast.type === 'error' ? 'var(--danger)' : 'var(--primary)'
          }`,
          animation: 'slideInRight 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards',
          minWidth: '250px'
        }}>
          {toast.type === 'success' && <CheckCircle size={20} color="var(--success)" />}
          {toast.type === 'error' && <AlertCircle size={20} color="var(--danger)" />}
          {toast.type === 'info' && <Info size={20} color="var(--primary)" />}
          <span style={{ fontWeight: 500 }}>{toast.message}</span>
        </div>
      ))}
    </div>
  );
};

export default Toast;
