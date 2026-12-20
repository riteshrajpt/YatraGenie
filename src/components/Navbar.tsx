import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, X, LogOut, LayoutDashboard, MapPinned, LifeBuoy, UserRound, ChevronDown } from 'lucide-react';
import { toast } from 'react-toastify';
import type { RootState, AppDispatch } from '../store';
import { logout } from '../store/authSlice';
import { usePermissionsQuery } from '../api/enterprise';
import { usePublicSiteQuery } from '../api/site';
import { sbLogout } from '../api/supabaseCore';
import Brand from './Brand';
const staffLinks = [
  { to: '/admin/fleet', label: 'Fleet and rentals', permission: 'fleet.manage' },
  { to: '/admin/reports', label: 'Reports and analytics', permission: 'reports.read' },
  { to: '/admin/crm', label: 'Travel inquiry CRM', permission: 'crm.manage' },
  { to: '/admin/support', label: 'Customer support', permission: 'support.manage' },
  { to: '/admin/notifications', label: 'Notifications', permission: 'notifications.manage' },
  { to: '/admin/catalog', label: 'Package studio', permission: 'catalog.manage' },
  { to: '/admin/policies', label: 'Policy management', permission: 'policies.read' },
  { to: '/admin/finance', label: 'Finance workspace', permission: 'finance.read' },
  { to: '/admin/site', label: 'Website content', permission: 'content.manage' },
  { to: '/admin/staff', label: 'Staff permissions', permission: 'staff.manage' },
  { to: '/admin/audit', label: 'Audit history', permission: 'audit.read' },
];
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const { token, user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = !!user?.roles?.includes('Admin');
  const { data: access } = usePermissionsQuery(undefined, { skip: !token });
  const { data: site } = usePublicSiteQuery();
  const content = site?.content;
  const links = content?.navigation.filter(n => n.area === 'Header' && n.enabled) || [];
  useEffect(() => { const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setMenuOpen(false); setAccountOpen(false); document.querySelectorAll('details.yg-mega-menu[open]').forEach(e => e.removeAttribute('open')); } }; document.addEventListener('keydown', escape); return () => document.removeEventListener('keydown', escape); }, []);
  useEffect(() => { if (!accountOpen) return; const outside = (event: PointerEvent) => { if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false); }; document.addEventListener('pointerdown', outside); return () => document.removeEventListener('pointerdown', outside); }, [accountOpen]);
  function closeMenus() { setMenuOpen(false); setAccountOpen(false); }
  async function signOut() { try { await sbLogout(); dispatch(logout()); closeMenus(); navigate('/'); } catch { toast.error('Could not revoke your session. Check your connection and retry sign out.'); } }
  return <header className="yg-header">{access?.requiresMfaSetup && <div className="bg-blue-50 border-b border-blue-200 px-4 py-2 text-center text-sm font-medium text-blue-800"><Link to="/account/security" className="underline hover:text-blue-950">Enable an authenticator to access staff tools.</Link></div>}<div className="yg-shell yg-header-inner"><Brand onNavigate={closeMenus} /><nav className="yg-desktop-nav" aria-label="Main navigation">{links.filter(n => !n.parentKey).map(item => {
    const children = links.filter(n => n.parentKey === item.key);
    return children.length ? <details className="yg-mega-menu" key={item.key}><summary>{item.label}<ChevronDown size={15} /></summary><div>{item.url && <Link to={item.url} onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>{item.label}</Link>}{children.map(child => <Link key={child.key} to={child.url} onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>{child.label}</Link>)}</div></details> : <NavLink key={item.key} to={item.url || '/'} end={item.url === '/'} className={({ isActive }) => isActive ? 'is-active' : ''}>{item.label}</NavLink>;
  })}</nav><div className="yg-header-actions">{content?.contactUrl && <Link className="yg-nav-help" to={content.contactUrl}><LifeBuoy size={18} /><span>{content.contactLabel}</span></Link>}
    {token ? <div className="yg-account" ref={accountRef}><button className="yg-account-button" aria-label="Open account menu" aria-expanded={accountOpen} aria-controls="yg-account-menu" onClick={() => setAccountOpen(!accountOpen)}><span className="yg-avatar">{user?.email?.charAt(0).toUpperCase() || <UserRound size={17} />}</span><span>My account</span></button>{accountOpen && <div id="yg-account-menu" className="yg-account-menu"><p>{user?.email}</p><Link onClick={closeMenus} to="/account"><UserRound size={16} />My profile and support</Link><Link onClick={closeMenus} to="/my-bookings"><MapPinned size={16} />My bookings</Link><Link onClick={closeMenus} to="/account/security"><UserRound size={16} />Account security</Link>{staffLinks.filter(l => access?.permissions.includes(l.permission)).map(l => <Link key={l.to} onClick={closeMenus} to={l.to}><LayoutDashboard size={16} />{l.label}</Link>)}{isAdmin && <><Link onClick={closeMenus} to="/admin/operations"><LayoutDashboard size={16} />Agency dashboard</Link><Link onClick={closeMenus} to="/admin/packages"><LayoutDashboard size={16} />Packages</Link><Link onClick={closeMenus} to="/admin/vehicle-prices"><LayoutDashboard size={16} />Vehicle pricing</Link><Link onClick={closeMenus} to="/admin/boarding-points"><LayoutDashboard size={16} />Boarding points</Link></>}<button onClick={() => void signOut()}><LogOut size={16} />Sign out</button></div>}</div> : <Link className="yg-button yg-button--small" to="/login">Sign in</Link>}
    <button className="yg-mobile-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="yg-mobile-menu" onClick={() => { setMenuOpen(!menuOpen); setAccountOpen(false); }}>{menuOpen ? <X size={23} /> : <Menu size={23} />}</button></div></div>
    {menuOpen && <nav className="yg-mobile-menu yg-shell" id="yg-mobile-menu" aria-label="Mobile navigation">{links.map(item => <Link key={item.key} onClick={closeMenus} to={item.url || '/'} className={item.parentKey ? 'pl-5' : ''}>{item.label}</Link>)}{content?.contactUrl && <Link onClick={closeMenus} to={content.contactUrl}>{content.contactLabel}</Link>}{token && <Link onClick={closeMenus} to="/my-bookings">My bookings</Link>}{staffLinks.filter(l => access?.permissions.includes(l.permission)).map(l => <Link key={l.to} onClick={closeMenus} to={l.to}>{l.label}</Link>)}</nav>}
    {isAdmin && location.pathname.startsWith('/admin') && <nav className="yg-admin-nav yg-shell" aria-label="Agency management"><NavLink to="/admin/operations">Agency</NavLink><NavLink to="/admin/packages">Packages</NavLink><NavLink to="/admin/vehicle-prices">Pricing</NavLink><NavLink to="/admin/boarding-points">Boarding points</NavLink>{staffLinks.map(l => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}</nav>}
  </header>;
}
