import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import apiClient, { applySession } from '../api/client';
import type { SessionResponse } from '../api/client';
import { errorMessage } from '../api/errors';
import { Field, Toggle } from '../components/PolicyFields';
interface SecurityStatus { twoFactorEnabled: boolean; recoveryCodesRemaining: number }
export default function AccountSecurity() {
  const [status, setStatus] = useState<SecurityStatus | null>(null);
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [code, setCode] = useState('');
  const [sharedKey, setSharedKey] = useState('');
  const [codes, setCodes] = useState<string[]>([]);
  const [recovery, setRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; apiClient.get<SecurityStatus>('/api/Auth/security').then(({ data }) => { if (active) setStatus(data); }).catch(error => { if (active) setError(errorMessage(error)); }); return () => { active = false; }; }, []);
  async function action(path: string, body: object, message: string) {
    setBusy(true); setError('');
    try {
      const { data } = await apiClient.post<{ session: SessionResponse; sharedKey?: string; recoveryCodes?: string[] }>('/api/Auth/security/' + path, body);
      applySession(data.session); setPassword(''); setCode(''); setNewPassword('');
      if (data.sharedKey) setSharedKey(data.sharedKey);
      if (data.recoveryCodes) { setCodes(data.recoveryCodes); setSharedKey(''); }
      setStatus((await apiClient.get<SecurityStatus>('/api/Auth/security')).data); toast.success(message);
    } catch (error) { setError(errorMessage(error)); } finally { setBusy(false); }
  }
  return <div className="max-w-3xl mx-auto p-6 md:p-12"><div className="erp-heading"><div><p className="erp-eyebrow">YOUR ACCOUNT</p><h1>Security settings</h1><p>Authenticator protection, password changes and active sessions.</p></div></div>{error && <p role="alert" className="erp-error">{error}</p>}
    <section className="erp-card"><h2>Authenticator verification</h2>{!status ? <p role="status">Loading security settings…</p> : <><p className="mb-4">Authenticator: <strong>{status.twoFactorEnabled ? 'Enabled' : 'Not enabled'}</strong>{status.twoFactorEnabled && ` · ${status.recoveryCodesRemaining} recovery codes remaining`}</p>{!status.twoFactorEnabled && !sharedKey && <form onSubmit={e => { e.preventDefault(); void action('authenticator/begin', { password }, 'Authenticator setup prepared. Enter the key into your authenticator app.'); }}><Field label="Current password"><input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></Field><button className="erp-button mt-4" disabled={busy}>Set up authenticator</button></form>}
      {sharedKey && <form onSubmit={e => { e.preventDefault(); void action('authenticator/enable', { code }, 'Authenticator enabled. Store your recovery codes securely.'); }}><p className="erp-notice">In your authenticator app, add a time-based account named YatraGenie and enter this private key. Keep the key private.</p><code className="block break-all p-4 bg-slate-100 mb-4">{sharedKey}</code><Field label="Current six-digit authenticator code"><input required autoComplete="one-time-code" inputMode="numeric" pattern="[0-9 ]{6,8}" value={code} onChange={e => setCode(e.target.value)} /></Field><button className="erp-button mt-4" disabled={busy}>Verify code and enable</button></form>}
      {status.twoFactorEnabled && <form onSubmit={e => { e.preventDefault(); void action('authenticator/disable', { password, code, recoveryCode: recovery }, 'Authenticator disabled and previous sessions revoked.'); }}><div className="erp-fields"><Field label="Current password"><input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></Field><Field label={recovery ? 'Unused recovery code' : 'Current authenticator code'}><input required autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value)} /></Field></div><Toggle label="Use a recovery code" value={recovery} onChange={setRecovery} /><button className="erp-button danger" disabled={busy}>Disable authenticator</button></form>}</>}
      {codes.length > 0 && <div className="erp-notice mt-5"><h3 className="font-bold mb-3">Save these recovery codes privately</h3><p>Each code works once. These codes are shown only in this response.</p><pre className="p-4">{codes.join('\n')}</pre><button className="erp-button secondary" onClick={() => setCodes([])}>I have stored my recovery codes</button></div>}</section>
    <form className="erp-card" onSubmit={e => { e.preventDefault(); void action('password', { currentPassword: password, newPassword }, 'Password changed and previous sessions revoked.'); }}><h2>Change password</h2><div className="erp-fields"><Field label="Current password"><input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></Field><Field label="New password"><input type="password" required minLength={8} autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /></Field></div><button className="erp-button mt-4" disabled={busy}>Change password</button></form>
    <section className="erp-card"><h2>Other signed-in sessions</h2><p>This revokes your existing sessions and issues a fresh session for this browser.</p><button className="erp-button secondary mt-4" disabled={busy} onClick={() => void action('revoke-other-sessions', {}, 'Other sessions revoked.')}>Sign out other sessions</button></section>
  </div>;
}
