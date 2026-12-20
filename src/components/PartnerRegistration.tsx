import { useState } from 'react';
import type { PartnerInput } from '../api/partners';
import { Field } from './PolicyFields';
export default function PartnerRegistration({ staff, busy, onSubmit, initial }: { staff: boolean; busy: boolean; initial?: PartnerInput; onSubmit: (input: PartnerInput) => Promise<void> }) {
  const [input, setInput] = useState<PartnerInput>(initial || { kind: 'Agent', businessName: '', contactName: '', email: '', phone: '', address: '' });
  return <form className="erp-card" onSubmit={event => { event.preventDefault(); void onSubmit(input); }}><h2>{initial ? 'Edit business profile' : staff ? 'Register a partner' : 'Apply as a travel partner'}</h2><p>Business details require independent approval. Approved contract rates are configured separately.</p><div className="erp-fields mt-4">
    <Field label="Partner type"><select disabled={!!initial} value={input.kind} onChange={event => setInput({ ...input, kind: event.target.value as PartnerInput['kind'] })}><option>Agent</option><option>Supplier</option></select></Field>
    {(['businessName', 'contactName', 'email', 'phone', 'address'] as const).map(name => <Field key={name} label={{ businessName: 'Business name', contactName: 'Contact name', email: 'Business email', phone: 'Phone', address: 'Business address' }[name]}><input required maxLength={name === 'address' ? 1000 : name === 'email' ? 254 : name === 'phone' ? 30 : 200} type={name === 'email' ? 'email' : 'text'} value={input[name]} onChange={event => setInput({ ...input, [name]: event.target.value })} /></Field>)}
    <Field label="GSTIN (if registered)"><input maxLength={15} value={input.gstin || ''} onChange={event => setInput({ ...input, gstin: event.target.value.toUpperCase() || undefined })} /></Field>
    {staff && !initial && <Field label="Existing portal user ID (optional)"><input maxLength={450} value={input.portalUserId || ''} onChange={event => setInput({ ...input, portalUserId: event.target.value || undefined })} /></Field>}
  </div><button disabled={busy} className="erp-button mt-4">Submit for approval</button></form>;
}
