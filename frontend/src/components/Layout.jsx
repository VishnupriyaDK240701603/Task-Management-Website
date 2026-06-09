import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Calendar, BarChart2, LogOut, Menu, X, CheckSquare } from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Tasks', icon: <LayoutDashboard size={20} /> },
    { path: '/calendar', label: 'Calendar', icon: <Calendar size={20} /> },
    { path: '/analytics', label: 'Analytics', icon: <BarChart2 size={20} /> },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile Menu Toggle */}
      <div style={{
        position: 'fixed', top: '1rem', right: '1rem', zIndex: 100,
        display: 'block'
      }} className="mobile-toggle">
        <button className="btn-icon glass-panel" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`glass-panel sidebar ${isMobileMenuOpen ? 'open' : ''}`} style={{
        width: '260px',
        margin: '1rem',
        padding: '2rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        height: 'calc(100vh - 2rem)',
        zIndex: 50,
        transition: 'transform 0.3s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary), var(--accent-purple))',
            padding: '0.5rem',
            borderRadius: '0.75rem',
            boxShadow: 'var(--glow-primary)'
          }}>
            <CheckSquare size={24} color="white" />
          </div>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }} className="text-gradient">TaskFlow</h2>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '0.875rem 1rem', borderRadius: '0.75rem',
                color: isActive ? 'white' : 'var(--text-muted)',
                background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                border: isActive ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
                transition: 'all 0.2s ease',
                fontWeight: isActive ? 500 : 400,
              })}
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', borderTop: 'var(--glass-border)', paddingTop: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-pink))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 'bold', fontSize: '1.2rem', color: 'white'
            }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: 500, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.name || 'User'}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Online</div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.75rem', borderRadius: '0.5rem',
              background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              cursor: 'pointer', transition: 'all 0.2s ease',
              fontWeight: 500
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'var(--danger)';
              e.currentTarget.style.color = 'white';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
              e.currentTarget.style.color = 'var(--danger)';
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{
        flex: 1,
        marginLeft: '280px', /* Sidebar width + margin */
        padding: '2rem',
        maxWidth: '1000px',
        animation: 'fadeIn 0.5s ease'
      }} className="main-content">
        {children}
      </main>

      {/* Responsive Styles via a style tag for simplicity without adding new CSS files */}
      <style>{`
        .nav-link:hover:not(.active) {
          background: rgba(255,255,255,0.05) !important;
          color: white !important;
        }
        @media (min-width: 769px) {
          .mobile-toggle { display: none !important; }
        }
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-120%);
          }
          .sidebar.open {
            transform: translateX(0);
          }
          .main-content {
            marginLeft: 0 !important;
            padding: 4rem 1rem 1rem 1rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Layout;
