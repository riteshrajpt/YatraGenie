import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { registerUser } from '../store/authSlice';
import { toast } from 'react-toastify';
import { Eye, EyeOff, User, Mail, Lock, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';

const Signup: React.FC = () => {
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading } = useSelector((state: RootState) => state.auth);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      const resultAction = await dispatch(registerUser({ email, password }));
      if (registerUser.fulfilled.match(resultAction)) {
        navigate('/');
      }
    } catch (err) {
      console.error('Signup error:', err);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50 relative overflow-hidden px-4 py-12">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         <div className="absolute top-[10%] right-[10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-60" />
         <div className="absolute bottom-[10%] left-[10%] w-[40%] h-[40%] bg-amber-50 rounded-full blur-[120px] opacity-40" />
      </div>

      <div className="w-full max-w-5xl relative z-10 flex flex-col lg:flex-row bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/10 border border-slate-100 overflow-hidden">
        
        {/* Left Side: Branding/Info */}
        <div className="lg:w-5/12 bg-blue-900 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_0%_0%,rgba(59,130,246,0.4),transparent)]" />
          
          <div className="relative z-10">
            <Link to="/" className="flex items-center gap-2 text-2xl font-black tracking-tight mb-12">
              <span className="bg-white/10 p-2 rounded-xl">🧞</span>
              <span>YatraGenie</span>
            </Link>
            
            <h2 className="text-4xl font-black leading-tight mb-6">Start Your <br /><span className="text-blue-400">Next Adventure</span> With Us.</h2>
            <p className="text-blue-200/70 font-medium text-lg leading-relaxed mb-10">Join 50,000+ travelers who trust YatraGenie for their premium transportation and holiday needs.</p>
            
            <div className="space-y-6">
              {[
                'Access to Elite Vehicle Fleet',
                'Exclusive Member-Only Packages',
                '24/7 Roadside Assistance',
                'Secure & Instant Bookings'
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-3 group">
                  <div className="bg-blue-500/20 p-1 rounded-full group-hover:bg-blue-500/40 transition-colors">
                    <CheckCircle2 size={18} className="text-blue-400" />
                  </div>
                  <span className="font-bold text-sm text-blue-100">{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-12 pt-8 border-t border-white/10">
            <p className="text-xs font-black text-blue-300 uppercase tracking-widest">Global Travel Partner</p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:w-7/12 p-12 lg:p-16">
          <div className="mb-10">
            <h3 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Create Credentials</h3>
            <p className="text-slate-500 font-medium">Please enter your details to initialize your account.</p>
          </div>

          <form onSubmit={handleSignup} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Full Identity</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input 
                  type="text" 
                  value={userName} 
                  onChange={(e) => setUserName(e.target.value)} 
                  placeholder="John Doe"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium" 
                  required
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="traveler@world.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium" 
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-12 py-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium" 
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 p-1"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Verify</label>
              <div className="relative group">
                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium" 
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2 pt-4">
              <button 
                type="submit" 
                disabled={loading} 
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-600/30 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Create My Account <ArrowRight size={20} /></>
                )}
              </button>
            </div>
          </form>

          <div className="mt-10 text-center">
            <p className="text-slate-400 font-bold text-sm">
              Already have an account? <Link to="/login" className="text-blue-600 hover:text-blue-500 font-black ml-1 transition-colors">Authorize Entry</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
