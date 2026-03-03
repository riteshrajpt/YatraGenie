import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { logout } from '../store/authSlice';
import { Car, Package, ShoppingBag, LogOut, Menu, X, Settings, PlusCircle, Compass } from 'lucide-react';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, token } = useSelector((state: RootState) => state.auth);
  const isLoggedIn = !!token;
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    setIsOpen(false);
  };

  const NavLink = ({ to, icon: Icon, children }: any) => (
    <Link 
      to={to} 
      onClick={() => setIsOpen(false)}
      className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition-all text-sm font-black uppercase tracking-widest"
    >
      <Icon size={18} className="text-blue-600" />
      <span>{children}</span>
    </Link>
  );

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100 h-20 flex items-center shadow-sm">
      <div className="container mx-auto px-6 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-blue-600/30 group-hover:rotate-12 transition-transform">
            🧞
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tighter text-slate-900 leading-none">YatraGenie</span>
            <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] leading-none mt-1">Travel ERP</span>
          </div>
        </Link>

        {/* Desktop Menu */}
<<<<<<< HEAD
        <div className="hidden lg:flex items-center gap-2">
          <NavLink to="/" icon={Car}>Fleet</NavLink>
          <NavLink to="/packages" icon={Package}>Tours</NavLink>
=======
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }} className="desktop-menu">
          <NavLink to="/" icon={Car}>Vehicles...</NavLink>
          <NavLink to="/packages" icon={Package}>Packages</NavLink>
>>>>>>> 5824198a8163fa2b217fe7fa19d7988a627e096b
          
          <div className="h-8 w-[1px] bg-slate-100 mx-4" />

          {/* Admin Tools Section */}
          <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-2xl border border-slate-100 mr-4">
            <NavLink to="/admin/packages" icon={PlusCircle}>Create Package</NavLink>
            <NavLink to="/admin/vehicle-prices" icon={Settings}>Set Prices</NavLink>
          </div>

          {isLoggedIn ? (
            <div className="flex items-center gap-4">
              <Link to="/my-bookings" className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-all relative">
                <ShoppingBag size={20} />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full border-2 border-white text-[8px] font-black text-white flex items-center justify-center">1</span>
              </Link>
              
              <div className="flex items-center gap-3 pl-2 pr-4 py-1.5 bg-blue-900 rounded-2xl border border-blue-800 shadow-lg shadow-blue-900/20">
                <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-xs font-black text-white uppercase shadow-inner">
                  {user?.email?.charAt(0) || 'U'}
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1">Explorer</span>
                  <span className="text-xs font-black text-white leading-none truncate max-w-[120px]">
                    {user?.email}
                  </span>
                </div>
              </div>

              <button 
                onClick={handleLogout}
                className="w-10 h-10 bg-red-50 text-red-500 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link 
              to="/login" 
              className="bg-blue-600 text-white text-sm font-black px-8 py-3 rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30 uppercase tracking-widest"
            >
              Authorize
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setIsOpen(!isOpen)} className="lg:hidden w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-600">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden absolute top-20 left-0 w-full bg-white border-b border-slate-100 p-6 space-y-4 animate-in slide-in-from-top duration-300 shadow-2xl">
          <NavLink to="/" icon={Car}>Fleet Rentals</NavLink>
          <NavLink to="/packages" icon={Package}>Tour Packages</NavLink>
          
          <div className="pt-4 border-t border-slate-50">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-4">Administrative Tools</p>
            <NavLink to="/admin/packages" icon={PlusCircle}>Create New Package</NavLink>
            <NavLink to="/admin/vehicle-prices" icon={Settings}>Manage Route Prices</NavLink>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100">
            {isLoggedIn ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-[2rem]">
                  <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black">{user?.email?.charAt(0).toUpperCase()}</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1">Authenticated</span>
                    <span className="text-sm font-black text-slate-900 leading-none truncate max-w-[200px]">{user?.email}</span>
                  </div>
                </div>
                <button onClick={handleLogout} className="w-full bg-red-50 text-red-600 py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2">
                  <LogOut size={16} /> Deauthorize Session
                </button>
              </div>
            ) : (
              <Link to="/login" onClick={() => setIsOpen(false)} className="block bg-blue-600 text-white text-center py-5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-blue-600/20">
                Authorize Access
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
