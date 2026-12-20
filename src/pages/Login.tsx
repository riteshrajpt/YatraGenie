import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { loginUser } from '../store/authSlice';
import { Eye, EyeOff, ShieldCheck, Key, Mail, Lock, ArrowRight, Compass } from 'lucide-react';

const inputClass =
  'w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-3 focus:ring-blue-500/15 focus:border-blue-600 outline-none transition-all';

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
        twoFactorRecoveryCode: twoFactorRecoveryCode || undefined,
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
    <div className="min-h-[calc(100vh-86px)] flex items-center justify-center bg-[#f7f9fc] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mx-auto mb-4">
              <Compass size={24} strokeWidth={1.8} />
            </div>
            <h1 className="text-2xl font-bold text-[#13243b] tracking-tight">Welcome back</h1>
            <p className="text-sm text-slate-500 mt-1.5">Sign in to manage your trips and bookings.</p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5">
              <ShieldCheck className="text-red-600 mt-0.5 shrink-0" size={17} />
              <div className="text-sm">
                <p className="text-red-800 font-medium leading-snug">{error}</p>
                {error.includes('register') && (
                  <Link to="/signup" className="text-red-700 font-semibold underline mt-1 inline-block">
                    Create an account instead
                  </Link>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700">
                Email
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-11`}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShow2FA(!show2FA)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                <ShieldCheck size={14} />
                {show2FA ? 'Hide two-factor code' : 'Use two-factor authentication'}
              </button>
            </div>

            {show2FA && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-2fa" className="block text-xs font-semibold text-slate-600">
                    Authenticator code
                  </label>
                  <div className="relative">
                    <ShieldCheck size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-2fa"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value)}
                      placeholder="6-digit code"
                      className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono tracking-widest focus:ring-3 focus:ring-blue-500/15 focus:border-blue-600 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="login-recovery" className="block text-xs font-semibold text-slate-600">
                    Recovery code (optional)
                  </label>
                  <div className="relative">
                    <Key size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-recovery"
                      type="text"
                      value={twoFactorRecoveryCode}
                      onChange={(e) => setTwoFactorRecoveryCode(e.target.value)}
                      placeholder="Recovery code"
                      className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono tracking-wide focus:ring-3 focus:ring-blue-500/15 focus:border-blue-600 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2463eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white py-3 rounded-xl font-semibold text-sm shadow-sm hover:shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign in <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-slate-100 text-center space-y-2.5 text-sm">
            <p className="text-slate-600">
              New to YatraGenie?{' '}
              <Link to="/signup" className="text-blue-600 hover:text-blue-700 font-semibold">
                Create an account
              </Link>
            </p>
            <p className="text-xs text-slate-500">
              Need to confirm your email?{' '}
              <Link to="/request-verification" className="text-blue-600 hover:underline font-medium">
                Resend verification
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
