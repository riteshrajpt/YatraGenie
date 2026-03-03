import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { loginUser } from '../store/authSlice';
import { Eye, EyeOff, ShieldCheck, Key, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';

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
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50 relative overflow-hidden px-4 py-12">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-60" />
         <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-[120px] opacity-60" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        <div className="bg-white rounded-[2rem] shadow-2xl shadow-blue-900/10 border border-slate-100 overflow-hidden transform transition-all duration-500 hover:shadow-blue-900/20">
          {/* Header */}
          <div className="bg-blue-900 p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,rgba(59,130,246,0.3),transparent)]" />
            <div className="relative z-10">
              <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-white/20 transform -rotate-6 transition-transform hover:rotate-0">
                <span className="text-4xl">🧞</span>
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight mb-2">Welcome Back</h2>
              <p className="text-blue-200/70 font-medium">Continue your journey with YatraGenie</p>
            </div>
          </div>

          <div className="p-10">
            {error && (
              <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top duration-300">
                <ShieldCheck className="text-red-500 mt-0.5 shrink-0" size={18} />
                <div className="text-sm">
                  <p className="text-red-700 font-bold leading-tight">{error}</p>
                  {error.includes('register') && (
                    <Link to="/signup" className="text-red-600 font-black underline mt-1 block">Create an account instead</Link>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Protocol</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    placeholder="traveler@example.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium" 
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Security Key</label>
                  <button type="button" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-500">Lost Access?</button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-12 py-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium" 
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* 2FA Toggle */}
              <div className="pt-2">
                <button 
                  type="button" 
                  onClick={() => setShow2FA(!show2FA)}
                  className="flex items-center gap-2 text-xs font-black text-blue-600 uppercase tracking-widest hover:gap-3 transition-all"
                >
                  <Sparkles size={14} />
                  {show2FA ? 'Standard Access Mode' : 'Advanced 2FA Mode'}
                </button>
              </div>

              {show2FA && (
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4 animate-in fade-in zoom-in duration-300">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Authenticator Code</label>
                    <div className="relative">
                      <ShieldCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        value={twoFactorCode} 
                        onChange={(e) => setTwoFactorCode(e.target.value)} 
                        placeholder="000000"
                        className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono tracking-widest" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Recovery Token</label>
                    <div className="relative">
                      <Key size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        value={twoFactorRecoveryCode} 
                        onChange={(e) => setTwoFactorRecoveryCode(e.target.value)} 
                        placeholder="R-XXXX-XXXX"
                        className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono tracking-widest" 
                      />
                    </div>
                  </div>
                </div>
              )}
              
              <button 
                type="submit" 
                disabled={loading} 
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-600/30 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Authorize & Enter <ArrowRight size={20} /></>
                )}
              </button>
            </form>
            
            <div className="mt-10 text-center">
              <p className="text-slate-400 font-bold text-sm">
                New to the platform? <Link to="/signup" className="text-blue-600 hover:text-blue-500 font-black ml-1 transition-colors">Create Credentials</Link>
              </p>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-slate-400 text-xs font-bold uppercase tracking-[0.3em]">
          Powered by YatraGenie Enterprise System
        </p>
      </div>
    </div>
  );
};

export default Login;
