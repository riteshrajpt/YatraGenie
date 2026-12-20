import { useState } from 'react';
import { useAuditQuery, enterpriseError } from '../api/enterprise';
import AdminShell from '../components/AdminShell';
import { Field } from '../components/PolicyFields';
export default function AuditHistory() {
  const [entityId, setEntityId] = useState('');
  const [page, setPage] = useState(1);
  const { data, error, isLoading } = useAuditQuery({ page, entityId: entityId || undefined });
  return <AdminShell><div className="erp-heading"><div><p className="erp-eyebrow">ACCOUNTABILITY</p><h1>Audit history</h1><p>Append-only history of policy, acceptance and staff permission changes.</p></div></div><section className="erp-card"><Field label="Filter by exact entity ID"><input value={entityId} onChange={e => { setEntityId(e.target.value); setPage(1); }} placeholder="Policy version, quote, booking or user ID" /></Field></section>{error && <p className="erp-error" role="alert">{enterpriseError(error)}</p>}{isLoading && <p role="status">Loading audit records…</p>}{data?.items.map(event => <article key={event.id} className="erp-card"><h2>{event.action}</h2><p>{new Date(event.createdAt).toLocaleString()} · Staff {event.actorId}</p><p className="mt-2">{event.reason}</p><p className="mt-2 text-sm">{event.entityType} · {event.entityId}<br />Correlation: {event.correlationId}</p><details className="mt-3"><summary>View recorded evidence</summary><pre className="erp-json">{JSON.stringify(JSON.parse(event.evidenceJson), null, 2)}</pre></details></article>)}{data && !data.items.length && <p>No recorded changes match this filter.</p>}<div className="erp-pagination"><button className="erp-button secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page}</span><button className="erp-button secondary" disabled={!data || page * data.pageSize >= data.totalCount} onClick={() => setPage(page + 1)}>Next</button></div></AdminShell>;
}
