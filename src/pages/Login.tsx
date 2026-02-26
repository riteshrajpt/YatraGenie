import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // For demonstration, mock the login process
      // In a real app, replace this with your actual login logic and token storage
      if (email && password) {
        localStorage.setItem('yatra_token', 'mock_token_12345');
        navigate('/');
      } else {
        setError('Please enter both email and password.');
      }
    } catch (err) {
      setError('Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="card" style={{ padding: '2rem', width: '400px', backgroundColor: 'white', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        <h2 style={{ marginBottom: '1.5rem', textAlign: 'center', color: 'var(--primary)', fontWeight: 'bold' }}>🧞 Welcome to YatraGenie</h2>
        
        {error && <div style={{ color: 'var(--error)', backgroundColor: '#fee2e2', padding: '0.8rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="e.g., example@domain.com"
              style={{ padding: '0.8rem', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '1rem', outline: 'none' }} 
              required
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••"
              style={{ padding: '0.8rem', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '1rem', outline: 'none' }} 
              required
            />
          </div>
          
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '0.8rem', fontSize: '1.1rem', marginTop: '1rem' }}>
            {loading ? 'Logging in...' : 'Login Now'}
          </button>
        </form>
        
        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Don't have an account? <span style={{ color: 'var(--secondary)', cursor: 'pointer', fontWeight: 'bold' }}>Sign Up</span>
        </p>
      </div>
    </div>
  );
};

export default Login;
