import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import { enterpriseApi, usePermissionsQuery } from '../api/enterprise';
import { errorMessage } from '../api/errors';
import { Field, Toggle } from './PolicyFields';
interface Role { id: string; name: string; revision: string; permissions: string[]; custom: boolean; editable: boolean }
function Editor({ role, catalog, onSaved }: { role?: Role; catalog: string[]; onSaved: () => Promise<void> }) {
  const [name, setName] = useState(role?.name || ''); const [grants, setGrants] = useState(role?.permissions || []); const [reason, setReason] = useState(''); const [busy, setBusy] = useState(false);
  return <form onSubmit={async event => { event.preventDefault(); setBusy(true); try {
    const input = { name, permissions: grants, reason, revision: role?.revision };
    if (role) await apiClient.put('/api/v1/platform/roles/' + role.id, input); else await apiClient.post('/api/v1/platform/roles', input);
    await onSaved(); setReason(''); if (!role) { setName(''); setGrants([]); } toast.success('Staff role configuration saved.');
  } catch (error) { toast.error(errorMessage(error)); } finally { setBusy(false); } }}>
    {role?.editable === false && <p className="erp-notice">Another administrator must edit this role because it is assigned to your account.</p>}
    <Field label="Role name"><input required maxLength={100} pattern="[A-Za-z][A-Za-z0-9 _-]{1,99}" disabled={role && !role.custom || role?.editable === false} value={name} onChange={event => setName(event.target.value)} /></Field>
    <fieldset disabled={role?.editable === false || busy}><legend className="font-bold mt-4">Granular permissions</legend><div className="erp-checks">{catalog.map(permission => <Toggle key={permission} label={permission} value={grants.includes(permission)} onChange={checked => setGrants(previous => checked ? [...previous, permission] : previous.filter(p => p !== permission))} />)}</div>
      <Field label="Reason for access configuration"><textarea required maxLength={2000} value={reason} onChange={event => setReason(event.target.value)} /></Field><button className="erp-button mt-3" disabled={!reason.trim() || busy}>{role ? 'Save permission grants' : 'Create staff role'}</button>
    </fieldset>
  </form>;
}
export default function StaffRoleCatalog() {
  const [data, setData] = useState<{ items: Role[]; permissionCatalog: string[] } | null>(null); const [error, setError] = useState(''); const dispatch = useDispatch(); const { data: access } = usePermissionsQuery();
  async function reload() { setData((await apiClient.get('/api/v1/platform/roles')).data); dispatch(enterpriseApi.util.invalidateTags(['Staff', 'Permissions', 'Audit'])); }
  useEffect(() => { let active = true; apiClient.get('/api/v1/platform/roles').then(response => { if (active) setData(response.data); }).catch(error => { if (active) setError(errorMessage(error)); }); return () => { active = false; }; }, []);
  const catalog = data?.permissionCatalog.filter(permission => access?.permissions.includes(permission)) || [];
  return <section className="erp-card"><h2>Role definitions and permission grants</h2><p>Recovery administrator and customer roles are protected. You can grant only permissions you already hold; your own roles require another administrator.</p>{error && <p className="erp-error" role="alert">{error}</p>}{!data && !error && <p role="status">Loading roles…</p>}{data && <><details className="erp-row mt-4"><summary>Create a custom staff role</summary><Editor catalog={catalog} onSaved={reload} /></details>{data.items.map(role => <details className="erp-row mt-4" key={role.id + role.revision}><summary>{role.name} · {role.permissions.length} permissions</summary><Editor role={role} catalog={catalog} onSaved={reload} /></details>)}</>}</section>;
}
