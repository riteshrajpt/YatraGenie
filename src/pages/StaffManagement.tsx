import { useState } from 'react';
import { toast } from 'react-toastify';
import { useStaffQuery, useAssignStaffMutation, enterpriseError } from '../api/enterprise';
import type { Staff } from '../api/enterprise';
import AdminShell from '../components/AdminShell';
import { Field, Toggle } from '../components/PolicyFields';
import StaffRoleCatalog from '../components/StaffRoleCatalog';
function StaffEditor({ user, availableRoles }: { user: Staff; availableRoles: string[] }) {
  const [roles, setRoles] = useState(user.roles.filter(r => availableRoles.includes(r)));
  const [reason, setReason] = useState('');
  const [assign, state] = useAssignStaffMutation();
  return <form className="erp-card" onSubmit={async event => { event.preventDefault(); try { await assign({ id: user.id, roles, reason }).unwrap(); toast.success('Staff permissions updated.'); setReason(''); } catch (error) { toast.error(enterpriseError(error)); } }}><h2>{user.email}</h2><p>Existing roles: {user.roles.join(', ') || 'Customer'}</p><div className="erp-checks">{availableRoles.map(role => <Toggle key={role} label={role.replace(/([a-z])([A-Z])/g, '$1 $2')} value={roles.includes(role)} onChange={checked => setRoles(checked ? [...roles, role] : roles.filter(r => r !== role))} />)}</div><Field label="Reason for role changes"><input required maxLength={2000} value={reason} onChange={e => setReason(e.target.value)} /></Field><button className="erp-button mt-4" disabled={state.isLoading || !reason.trim()}>Save staff roles</button></form>;
}
export default function StaffManagement() {
  const [search, setSearch] = useState('');
  const { data, error, isLoading } = useStaffQuery(search);
  return <AdminShell><div className="erp-heading"><div><p className="erp-eyebrow">IDENTITY & ACCESS</p><h1>Staff permissions</h1><p>Assign responsibilities to existing registered accounts.</p></div></div><p className="erp-notice">Register a staff account before assigning roles. Policy editors and approvers should be different people. Administrative recovery roles and your own roles cannot be changed here.</p><StaffRoleCatalog /><div className="erp-card"><Field label="Find by email (first 50 matches)"><input type="search" value={search} onChange={e => setSearch(e.target.value)} /></Field></div>{error && <p role="alert" className="erp-error">{enterpriseError(error)}</p>}{isLoading && <p role="status">Loading accounts…</p>}{data?.items.map(user => <StaffEditor key={user.id + user.roles.join(',')} user={user} availableRoles={data.roles} />)}{data && !data.items.length && <p>No matching accounts.</p>}</AdminShell>;
}
