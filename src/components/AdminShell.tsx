import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { usePermissionsQuery } from '../api/enterprise';
import {
  Handshake,
  CarFront,
  BarChart3,
  Compass,
  Headphones,
  Bell,
  ClipboardList,
  ShieldCheck,
  Wallet,
  Globe,
  Package,
  Users,
  History,
} from 'lucide-react';

const links = [
  { to: '/admin/partners', text: 'Agents and suppliers', permission: 'partners.manage', icon: Handshake },
  { to: '/admin/fleet', text: 'Fleet and rentals', permission: 'fleet.manage', icon: CarFront },
  { to: '/admin/reports', text: 'Reports and analytics', permission: 'reports.read', icon: BarChart3 },
  { to: '/admin/crm', text: 'Travel inquiry CRM', permission: 'crm.manage', icon: Compass },
  { to: '/admin/support', text: 'Customer support', permission: 'support.manage', icon: Headphones },
  { to: '/admin/notifications', text: 'Notifications', permission: 'notifications.manage', icon: Bell },
  { to: '/admin/operations', text: 'Agency operations', permission: 'bookings.manage', icon: ClipboardList },
  { to: '/admin/policies', text: 'Policy management', permission: 'policies.read', icon: ShieldCheck },
  { to: '/admin/finance', text: 'Finance workspace', permission: 'finance.read', icon: Wallet },
  { to: '/admin/site', text: 'Website content', permission: 'content.manage', icon: Globe },
  { to: '/admin/catalog', text: 'Package studio', permission: 'catalog.manage', icon: Package },
  { to: '/admin/staff', text: 'Staff permissions', permission: 'staff.manage', icon: Users },
  { to: '/admin/audit', text: 'Audit history', permission: 'audit.read', icon: History },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const { data } = usePermissionsQuery();
  return (
    <div className="erp-shell">
      <aside className="erp-sidebar">
        <p className="erp-eyebrow">YatraGenie Workspace</p>
        <h2>Agency control</h2>
        <nav aria-label="Staff workspace">
          {links
            .filter(l => data?.permissions.includes(l.permission))
            .map(l => (
              <NavLink key={l.to} to={l.to}>
                <l.icon size={18} strokeWidth={1.85} />
                {l.text}
              </NavLink>
            ))}
        </nav>
        <p className="erp-sidebar-note">
          Changes to financial policies require independent approval before publication.
        </p>
      </aside>
      <div className="erp-workspace">{children}</div>
    </div>
  );
}
