import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { loginUser } from '../store/authSlice';
import { toast } from 'react-toastify';
import { Eye, EyeOff, ShieldCheck, Key } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorRecoveryCode, setTwoFactorRecoveryCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const loginPayload = {
        email,
        password,
        twoFactorCode: twoFactorCode || undefined,
        twoFactorRecoveryCode: twoFactorRecoveryCode || undefined
      };

      const resultAction = await dispatch(loginUser(loginPayload));
      if (loginUser.fulfilled.match(resultAction)) {
        navigate('/');
      }
    } catch (err) {
      console.error('Login dispatch error:', err);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '2rem 0' }}>
      <div className="card" style={{ padding: '2.5rem', width: '450px', backgroundColor: 'white', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        <h2 style={{ marginBottom: '0.5rem', textAlign: 'center', color: 'var(--primary)', fontWeight: 'bold' }}>🧞 Welcome Back</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>Login to your YatraGenie account</p>
        
        {error && error.includes('register') && (
          <div style={{ color: 'var(--error)', backgroundColor: '#fee2e2', padding: '0.8rem', borderRadius: '4px', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center' }}>
            {error} <Link to="/signup" style={{ fontWeight: 'bold', textDecoration: 'underline', color: 'var(--error)' }}>Sign up here</Link>
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="e.g., traveler@example.com"
              style={{ padding: '0.8rem', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '1rem', outline: 'none' }} 
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? "text" : "password"} 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="••••••••"
                style={{ width: '100%', padding: '0.8rem', paddingRight: '2.5rem', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '1rem', outline: 'none' }} 
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div style={{ marginTop: '0.5rem' }}>
            <button 
              type="button" 
              onClick={() => setShow2FA(!show2FA)}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', padding: 0 }}
            >
              {show2FA ? 'Hide 2FA Options' : 'Have Two-Factor Authentication?'}
            </button>
          </div>

          {show2FA && (
            <div style={{ backgroundColor: '#f8fafc', padding: '1.2rem', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <ShieldCheck size={14} /> 2FA CODE
                </label>
                <input 
                  type="text" 
                  value={twoFactorCode} 
                  onChange={(e) => setTwoFactorCode(e.target.value)} 
                  placeholder="Enter 6-digit code"
                  style={{ padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '0.9rem' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Key size={14} /> RECOVERY CODE
                </label>
                <input 
                  type="text" 
                  value={twoFactorRecoveryCode} 
                  onChange={(e) => setTwoFactorRecoveryCode(e.target.value)} 
                  placeholder="Recovery code (if needed)"
                  style={{ padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '0.9rem' }} 
                />
              </div>
            </div>
          )}
          
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '1rem', fontSize: '1.1rem', marginTop: '1rem' }}>
            {loading ? 'Logging in...' : 'Login Now'}
          </button>
        </form>
        
        <p style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Don't have an account? <Link to="/signup" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: 'bold' }}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
