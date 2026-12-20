import { useState } from 'react';
import { toast } from 'react-toastify';
import { usePoliciesQuery, usePolicyHistoryQuery, usePermissionsQuery, useCreatePolicyMutation, useSavePolicyMutation, useTransitionPolicyMutation, enterpriseError } from '../api/enterprise';
import type { PolicyCreate, PolicyDraft, PolicyKind, PolicyScope, PolicyVersion } from '../api/enterprise';
import { getPackages, getVehicleCategories, getVehicles } from '../api/inventory';
import { Choice, DraftFields, Field } from '../components/PolicyFields';
import AdminShell from '../components/AdminShell';
import { emptyDraft } from '../api/policyDraft';

function PolicyEditor({ version, onClose }: { version: PolicyVersion; onClose: () => void }) {
  const { data } = usePermissionsQuery();
  const permissions = data?.permissions || [];
  const [draft, setDraft] = useState<PolicyDraft>(version);
  const [reason, setReason] = useState('');
  const [preview, setPreview] = useState(false);
  const [save, saving] = useSavePolicyMutation();
  const [transition, changing] = useTransitionPolicyMutation();
  const editable = version.state === 'Draft' && permissions.includes('policies.write');
  const busy = saving.isLoading || changing.isLoading;
  const dirty = JSON.stringify(draft) !== JSON.stringify(version);
  async function saveDraft(event: React.FormEvent) {
    event.preventDefault();
    try { await save({ id: version.id, revision: version.revision, draft }).unwrap(); toast.success('Draft saved. It remains unapproved.'); }
    catch (error) { toast.error(enterpriseError(error)); }
  }
  async function action(name: string) {
    if (!reason.trim()) return toast.warn('Provide a reason for the history record.');
    if (dirty) return toast.warn('Save your draft changes before changing its status.');
    try { await transition({ id: version.id, action: name, revision: version.revision, reason }).unwrap(); toast.success('Policy history updated.'); }
    catch (error) { toast.error(enterpriseError(error)); }
  }
  const actions: [string, string, string, boolean][] = [
    ['submit', 'Submit for review', 'policies.write', version.state === 'Draft'],
    ['approve', 'Approve reviewed terms', 'policies.approve', version.state === 'InReview'],
    ['return-to-draft', 'Return for editing', 'policies.approve', version.state === 'InReview'],
    ['publish', 'Publish approved terms', 'policies.publish', version.state === 'Approved'],
    ['deactivate', 'Deactivate', 'policies.publish', version.state === 'Published'],
    ['archive', 'Archive version', 'policies.write', ['Draft', 'InReview', 'Approved', 'Inactive'].includes(version.state)],
    ['copy', 'Create next draft version', 'policies.write', true],
  ];
  return <section><div className="erp-heading"><div><p className="erp-eyebrow">{version.kind} · {version.scope} · VERSION {version.version}</p><h1>{version.name}</h1><p><span className={`erp-state ${version.state}`}>{version.state}</span> {version.approvedAt && `Approved ${new Date(version.approvedAt).toLocaleString()}`}</p></div><button type="button" className="erp-button secondary" onClick={onClose}>Back to policies</button></div>
    {version.state !== 'Published' && <p className="erp-notice">This version is {version.state.toLowerCase()}. Only approved, published and effective terms can apply to new production quotes. Previously accepted bookings retain their original snapshot.</p>}
    <form onSubmit={saveDraft}><fieldset disabled={busy}><DraftFields kind={version.kind} draft={draft} setDraft={setDraft} disabled={!editable} /><div className="erp-actions">{editable && <button className="erp-button" disabled={busy || !dirty}>Save draft</button>}<button type="button" className="erp-button secondary" onClick={() => setPreview(!preview)}>{preview ? 'Hide' : 'Show'} customer text preview</button></div></fieldset></form>
    {preview && <section className="erp-card mt-5"><h2>Customer-facing terms preview</h2><p className="erp-preview">{draft.customerText || 'No customer terms have been written.'}</p><p className="mt-4 text-sm">Structured financial rules above are also displayed in the itemized quote before acceptance.</p></section>}
    <section className="erp-card mt-5"><h2>Review and publication</h2><p className="mb-4">An authorized colleague must approve financial content. Creators and last editors cannot approve their own version. Publication changes future quotes only.</p><Field label="Reason for this action"><input maxLength={2000} value={reason} onChange={e => setReason(e.target.value)} placeholder="Explain your review decision or version change" /></Field><div className="erp-actions">{actions.filter(([, , permission, visible]) => visible && permissions.includes(permission)).map(([name, label]) => <button key={name} type="button" disabled={busy || dirty || !reason.trim()} className={`erp-button ${['archive', 'deactivate'].includes(name) ? 'danger' : 'secondary'}`} onClick={() => void action(name)}>{label}</button>)}</div></section>
  </section>;
}

function CreatePolicy({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const [kind, setKind] = useState<PolicyKind>('Tax');
  const [scope, setScope] = useState<PolicyScope>('Global');
  const [product, setProduct] = useState<'Package' | 'Vehicle'>('Package');
  const [name, setName] = useState('');
  const [entityId, setEntityId] = useState('');
  const [options, setOptions] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState(emptyDraft('Tax'));
  const [create, state] = useCreatePolicyMutation();
  async function changeScope(next: PolicyScope) {
    setScope(next); setEntityId(''); setOptions([]);
    if (next === 'Package') setProduct('Package');
    if (next === 'Vehicle' || next === 'VehicleCategory') setProduct('Vehicle');
    setLoading(true);
    try {
      if (next === 'Package') setOptions((await getPackages()).data.map(p => ({ id: p.id, name: p.title })));
      if (next === 'Vehicle') setOptions((await getVehicles()).data.map(p => ({ id: p.id, name: p.modelName + ' · ' + p.regNo })));
      if (next === 'VehicleCategory') setOptions((await getVehicleCategories()).data.map(p => ({ id: p.id, name: p.name })));
    } catch (error) { toast.error(enterpriseError(error)); } finally { setLoading(false); }
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const body: PolicyCreate = { name, kind, scope, product: scope === 'Global' ? null : product, packageId: scope === 'Package' ? Number(entityId) : null, vehicleCategoryId: scope === 'VehicleCategory' ? Number(entityId) : null, vehicleId: scope === 'Vehicle' ? Number(entityId) : null, draft };
    try { const result = await create(body).unwrap(); toast.success('Unapproved policy draft created.'); onCreated(result.definitionId); }
    catch (error) { toast.error(enterpriseError(error)); }
  }
  return <form onSubmit={submit}><div className="erp-heading"><div><p className="erp-eyebrow">NEW POLICY</p><h1>Create an unapproved draft</h1></div><button type="button" className="erp-button secondary" onClick={onClose}>Cancel</button></div><p className="erp-notice">No financial policy is activated by this form. Review, independent approval and publication are separate actions.</p><fieldset disabled={state.isLoading}><section className="erp-card"><div className="erp-fields"><Field label="Policy name"><input required maxLength={160} value={name} onChange={e => setName(e.target.value)} /></Field><Choice label="Kind" value={kind} options={['Tax', 'Cancellation', 'Refund', 'Payment']} onChange={value => { setKind(value as PolicyKind); setDraft(emptyDraft(value as PolicyKind)); }} /><Choice label="Assignment scope" value={scope} options={['Global', 'Service', 'Package', 'VehicleCategory', 'Vehicle']} onChange={value => void changeScope(value as PolicyScope)} />{scope !== 'Global' && <Choice label="Service" value={product} options={['Package', 'Vehicle']} disabled={scope !== 'Service'} onChange={value => setProduct(value as 'Package' | 'Vehicle')} />}{!['Global', 'Service'].includes(scope) && <Field label={`Assigned ${scope}`}><select required disabled={loading} value={entityId} onChange={e => setEntityId(e.target.value)}><option value="">{loading ? 'Loading inventory…' : 'Choose existing inventory'}</option>{options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>}</div></section><DraftFields kind={kind} draft={draft} setDraft={setDraft} /><button disabled={state.isLoading || loading} className="erp-button">{state.isLoading ? 'Saving…' : 'Create draft'}</button></fieldset></form>;
}

function PolicyHistory({ familyId, onClose }: { familyId: string; onClose: () => void }) {
  const { data, error, isLoading } = usePolicyHistoryQuery(familyId);
  const [versionId, setVersionId] = useState('');
  const selected = data?.find(v => v.id === versionId) || data?.[0];
  if (isLoading) return <p role="status">Loading version history…</p>;
  if (error) return <p className="erp-error" role="alert">{enterpriseError(error)}</p>;
  return <><div className="erp-history" aria-label="Policy version history">{data?.map(v => <button type="button" key={v.id} aria-pressed={selected?.id === v.id} className="erp-button secondary" onClick={() => setVersionId(v.id)}>Version {v.version} · {v.state}</button>)}</div>{selected && <PolicyEditor key={selected.id + selected.revision} version={selected} onClose={onClose} />}</>;
}

export default function PolicyManagement() {
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState('');
  const [page, setPage] = useState(1);
  const [family, setFamily] = useState('');
  const [creating, setCreating] = useState(false);
  const { data: access } = usePermissionsQuery();
  const { data, isLoading, error, refetch } = usePoliciesQuery({ search, kind: kind || undefined, page });
  return <AdminShell>{creating ? <CreatePolicy onClose={() => setCreating(false)} onCreated={id => { setCreating(false); setFamily(id); }} /> : family ? <PolicyHistory key={family} familyId={family} onClose={() => setFamily('')} /> : <>
    <div className="erp-heading"><div><p className="erp-eyebrow">GOVERNANCE & FINANCE</p><h1>Policy management</h1><p>One source of truth for your customer terms and financial rules.</p></div>{access?.permissions.includes('policies.write') && <button className="erp-button" onClick={() => setCreating(true)}>Create policy</button>}</div>
    <p className="erp-notice">Precedence: exact package or vehicle → vehicle category → service → global default. All four mandatory policy kinds must be approved, published and effective before a quote can be accepted.</p>
    <div className="erp-card"><div className="erp-fields"><Field label="Search policies"><input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by policy name" /></Field><Field label="Policy kind"><select value={kind} onChange={e => { setKind(e.target.value); setPage(1); }}><option value="">All kinds</option>{['Tax', 'Cancellation', 'Refund', 'Payment'].map(k => <option key={k}>{k}</option>)}</select></Field></div></div>
    {error && <div className="erp-error" role="alert">{enterpriseError(error)} <button onClick={() => void refetch()}>Retry</button></div>}
    <div className="erp-card erp-table-wrap">{isLoading ? <p role="status">Loading policies…</p> : <><table className="erp-table"><thead><tr>{['Policy', 'Kind', 'Assignment', 'Latest version', ''].map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{data?.items.map(p => <tr key={p.id}><td><strong>{p.name}</strong></td><td>{p.kind}</td><td>{p.scope}{p.product && ` · ${p.product}`}{(p.packageId || p.vehicleCategoryId || p.vehicleId) && ` #${p.packageId || p.vehicleCategoryId || p.vehicleId}`}</td><td>v{p.latestVersion} <span className={`erp-state ${p.latestState}`}>{p.latestState}</span></td><td><button className="erp-button secondary" onClick={() => setFamily(p.id)}>View history</button></td></tr>)}</tbody></table>{!data?.items.length && <p className="p-6">No policies found. Create drafts for review; no business rules are approved automatically.</p>}<div className="erp-pagination"><button className="erp-button secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} · {data?.totalCount || 0} policies</span><button className="erp-button secondary" disabled={!data || page * data.pageSize >= data.totalCount} onClick={() => setPage(page + 1)}>Next</button></div></>}</div>
  </>}</AdminShell>;
}
