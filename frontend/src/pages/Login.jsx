import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import Toast from '../components/Toast';
import { Check } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [btnState, setBtnState] = useState('idle'); // 'idle', 'loading', 'success'
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toasts, addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (btnState !== 'idle') return;
    
    setBtnState('loading');
    
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      
      // Artificial delay to show the cinematic progress animation
      setTimeout(() => {
        setBtnState('success');
        
        // Wait for checkmark animation before redirecting
        setTimeout(() => {
          login(res.data.user, res.data.token);
          navigate('/');
        }, 800);
      }, 1500);
      
    } catch (error) {
      setBtnState('idle');
      addToast(error.response?.data?.error || 'Login failed', 'error');
    }
  };

  return (
    <div className="perspective-container" style={{
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '1rem',
      overflow: 'hidden',
      background: 'radial-gradient(circle at 50% 0%, #1e1b4b 0%, var(--bg-dark) 60%)'
    }}>
      {/* Glowing Silhouette Dashboard Background */}
      <div style={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '80vw', height: '60vh',
        background: 'linear-gradient(180deg, rgba(139, 92, 246, 0.15) 0%, rgba(14, 165, 233, 0.05) 100%)',
        borderRadius: '2rem',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 0 100px rgba(139, 92, 246, 0.2)',
        animation: 'pulseGlow 6s infinite ease-in-out',
        zIndex: 0,
        pointerEvents: 'none'
      }}>
        {/* Fake dashboard header line */}
        <div style={{ position: 'absolute', top: '2rem', left: '2rem', right: '2rem', height: '2px', background: 'rgba(255,255,255,0.05)' }}></div>
      </div>

      {/* Floating 3D Elements */}
      <div style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
        {/* Task Card Floating Left */}
        <div className="cinematic-element" style={{
          position: 'absolute', top: '20%', left: '15%',
          width: '180px', height: '80px',
          background: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(8px)',
          borderRadius: '1rem',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
          padding: '1rem',
          animationDelay: '0s'
        }}>
          <div style={{ width: '60%', height: '8px', background: 'var(--primary)', borderRadius: '4px', marginBottom: '1rem' }}></div>
          <div style={{ width: '40%', height: '6px', background: 'rgba(255,255,255,0.2)', borderRadius: '3px' }}></div>
        </div>

        {/* Metric Chart Floating Right */}
        <div className="cinematic-element" style={{
          position: 'absolute', bottom: '25%', right: '15%',
          width: '140px', height: '140px',
          background: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(8px)',
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
          animationDelay: '-4s',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', border: '4px solid var(--accent-purple)', borderRightColor: 'transparent' }}></div>
        </div>

        {/* Small Pill Top Right */}
        <div className="cinematic-element" style={{
          position: 'absolute', top: '15%', right: '25%',
          width: '80px', height: '30px',
          background: 'rgba(16, 185, 129, 0.2)',
          backdropFilter: 'blur(8px)',
          borderRadius: '15px',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          animationDelay: '-8s'
        }}></div>
      </div>

      {/* Login Form Center */}
      <div className="glass-form" style={{
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
        padding: '3rem 2.5rem',
        borderRadius: '1.5rem',
        width: '100%',
        maxWidth: '420px',
        textAlign: 'center',
        zIndex: 10
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px',
          borderRadius: '1rem',
          background: 'linear-gradient(135deg, var(--primary), var(--accent-purple))',
          marginBottom: '2rem',
          boxShadow: 'var(--glow-primary)',
          transform: 'rotate(-10deg)',
          transition: 'transform 0.3s ease'
        }}
        onMouseOver={(e) => e.currentTarget.style.transform = 'rotate(0deg)'}
        onMouseOut={(e) => e.currentTarget.style.transform = 'rotate(-10deg)'}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
            <path d="M2 17l10 5 10-5"></path>
            <path d="M2 12l10 5 10-5"></path>
          </svg>
        </div>
        
        <h2 style={{ marginBottom: '0.5rem', fontSize: '1.75rem', letterSpacing: '-0.03em' }} className="text-gradient">Welcome Back</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '0.95rem' }}>Sign in to continue to TaskFlow.</p>
        
        <form onSubmit={handleSubmit} style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="form-group" style={{ width: '100%' }}>
            <label className="form-label" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)' }}
              disabled={btnState !== 'idle'}
            />
          </div>
          <div className="form-group" style={{ width: '100%' }}>
            <label className="form-label" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)' }}
              disabled={btnState !== 'idle'}
            />
          </div>
          
          <div style={{ height: '48px', width: '100%', display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
            <button 
              type="submit" 
              className={`btn btn-primary btn-progress ${btnState !== 'idle' ? btnState : ''}`}
              style={{ 
                width: btnState === 'idle' ? '100%' : '48px',
                height: '48px',
                padding: btnState === 'idle' ? '0' : '0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1rem', fontWeight: 600
              }} 
              disabled={btnState !== 'idle'}
            >
              {btnState === 'idle' && 'Sign In'}
              {btnState === 'success' && (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{
                  strokeDasharray: 100, strokeDashoffset: 100, animation: 'drawCheck 0.5s ease forwards'
                }}>
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              )}
            </button>
          </div>
        </form>

        <p style={{ marginTop: '2rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Don't have an account? <Link to="/signup" style={{ fontWeight: 500 }}>Sign up</Link>
        </p>
      </div>
      <Toast toasts={toasts} />
    </div>
  );
};

export default Login;
