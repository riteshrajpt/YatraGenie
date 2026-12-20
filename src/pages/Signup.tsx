import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { registerUser } from '../store/authSlice';
import { toast } from 'react-toastify';
import { Eye, EyeOff, User, Mail, Lock, ShieldCheck, ArrowRight, Check } from 'lucide-react';

const inputClass =
  'w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-3 focus:ring-blue-500/15 focus:border-blue-600 outline-none transition-all';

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
        navigate('/login');
      }
    } catch (err) {
      console.error('Signup error:', err);
    }
  };

  return (
    <div className="min-h-[calc(100vh-86px)] flex items-center justify-center bg-[#f7f9fc] px-4 py-12">
      <div className="w-full max-w-4xl grid lg:grid-cols-12 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Left brand panel */}
        <div className="lg:col-span-5 bg-[#13243b] p-8 sm:p-10 text-white flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-amber-300 mb-4">
              YatraGenie
            </p>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight mb-4">
              Plan your next trip with ease.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed mb-8">
              Create an account to save wishlists, review clear itineraries, and book packages or vehicles securely.
            </p>

            <ul className="space-y-3.5 text-sm text-slate-200">
              {[
                'Curated holiday packages',
                'Flexible vehicle rentals',
                'Clear pricing & policies upfront',
                'Dedicated trip support',
              ].map((text) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/10 text-amber-300 flex items-center justify-center shrink-0">
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-400 mt-10 pt-6 border-t border-white/10">
            Secure checkout powered by Razorpay
          </p>
        </div>

        {/* Right form panel */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-[#13243b] tracking-tight">Create account</h2>
            <p className="text-sm text-slate-500 mt-1">Fill in your details to get started.</p>
          </div>

          <form onSubmit={handleSignup} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="signup-name" className="block text-sm font-semibold text-slate-700">
                Full name
              </label>
              <div className="relative group">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your full name"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="signup-email" className="block text-sm font-semibold text-slate-700">
                Email
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  id="signup-email"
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
              <label htmlFor="signup-password" className="block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create password"
                  className={`${inputClass} pr-10`}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-confirm" className="block text-sm font-semibold text-slate-700">
                Confirm password
              </label>
              <div className="relative group">
                <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  id="signup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="sm:col-span-2 pt-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#2463eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white py-3 rounded-xl font-semibold text-sm shadow-sm hover:shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Create account <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </form>

          <p className="mt-7 pt-6 border-t border-slate-100 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
