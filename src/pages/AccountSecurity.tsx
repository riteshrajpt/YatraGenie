import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { supabaseAuth } from '../api/supabaseClient';
import { sbUpdatePassword } from '../api/supabaseCore';
import { errorMessage } from '../api/errors';
import { Field } from '../components/PolicyFields';

interface AuthFactor {
  id: string;
  factor_type: string;
  status: string;
  friendly_name?: string;
}

interface AuthUserResponse {
  id: string;
  email: string;
  factors?: AuthFactor[];
}

export default function AccountSecurity() {
  const [factors, setFactors] = useState<AuthFactor[] | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [enrollingFactorId, setEnrollingFactorId] = useState('');
  const [sharedSecret, setSharedSecret] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadStatus = useCallback(async () => {
    const user = await supabaseAuth<AuthUserResponse>('/user', { method: 'GET' });
    setFactors(user.factors || []);
  }, []);

  useEffect(() => {
    let active = true;
    supabaseAuth<AuthUserResponse>('/user', { method: 'GET' })
      .then((user) => {
        if (active) {
          setFactors(user.factors || []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const verifiedTotp = factors?.find((f) => f.factor_type === 'totp' && f.status === 'verified');

  async function beginEnroll() {
    setBusy(true);
    setError('');
    try {
      const enrolled = await supabaseAuth<{
        id: string;
        totp?: { secret?: string; qr_code?: string };
      }>('/factors', {
        method: 'POST',
        body: JSON.stringify({ factor_type: 'totp', friendly_name: 'YatraGenie' }),
      });
      setEnrollingFactorId(enrolled.id);
      setSharedSecret(enrolled.totp?.secret || '');
      setQrCode(enrolled.totp?.qr_code || '');
      toast.info('Scan the QR code or enter the secret key in your authenticator app.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function verifyEnroll(e: React.FormEvent) {
    e.preventDefault();
    if (!enrollingFactorId) return;
    setBusy(true);
    setError('');
    try {
      const challenge = await supabaseAuth<{ id: string }>(
        `/factors/${encodeURIComponent(enrollingFactorId)}/challenge`,
        { method: 'POST', body: '{}' }
      );
      await supabaseAuth(`/factors/${encodeURIComponent(enrollingFactorId)}/verify`, {
        method: 'POST',
        body: JSON.stringify({ challenge_id: challenge.id, code: code.replace(/\s+/g, '') }),
      });
      setEnrollingFactorId('');
      setSharedSecret('');
      setQrCode('');
      setCode('');
      await loadStatus();
      toast.success('Authenticator app enabled.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function disableFactor(factorId: string) {
    setBusy(true);
    setError('');
    try {
      await supabaseAuth(`/factors/${encodeURIComponent(factorId)}`, { method: 'DELETE' });
      await loadStatus();
      toast.success('Authenticator app disabled.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await sbUpdatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated successfully.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function revokeOtherSessions() {
    setBusy(true);
    setError('');
    try {
      await supabaseAuth('/logout?scope=others', { method: 'POST' });
      toast.success('All other signed-in sessions have been revoked.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 space-y-5">
      <div className="erp-heading !mb-2">
        <div>
          <p className="erp-eyebrow">Your Account</p>
          <h1>Security settings</h1>
          <p>Authenticator protection, password changes, and active sessions.</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="erp-error">
          {error}
        </p>
      )}

      <section className="erp-card">
        <h2>Authenticator verification (2FA)</h2>
        {factors === null ? (
          <p role="status" className="text-sm text-slate-500">
            Loading security settings…
          </p>
        ) : (
          <>
            <p className="text-sm text-slate-600 mb-4">
              Authenticator:{' '}
              <span className={`erp-state ${verifiedTotp ? 'Active' : ''}`}>
                {verifiedTotp ? 'Enabled' : 'Not enabled'}
              </span>
            </p>

            {!verifiedTotp && !enrollingFactorId && (
              <button className="erp-button" disabled={busy} onClick={() => void beginEnroll()}>
                Set up authenticator
              </button>
            )}

            {enrollingFactorId && (
              <form onSubmit={verifyEnroll} className="space-y-4">
                <p className="erp-notice !mb-0">
                  Scan the QR code below or enter the setup key in your authenticator app (Google Authenticator, Authy, 1Password), then enter the 6-digit code to enable it.
                </p>
                {qrCode && (
                  <img
                    src={qrCode}
                    alt="Authenticator QR code"
                    className="w-44 h-44 rounded-xl border border-slate-200 bg-white p-2"
                  />
                )}
                {sharedSecret && (
                  <code className="block break-all p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-700">
                    {sharedSecret}
                  </code>
                )}
                <Field label="Six-digit authenticator code">
                  <input
                    required
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    pattern="[0-9 ]{6,8}"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </Field>
                <div className="erp-actions !mt-0">
                  <button className="erp-button" disabled={busy}>
                    Verify code and enable
                  </button>
                  <button
                    type="button"
                    className="erp-button secondary"
                    disabled={busy}
                    onClick={() => {
                      setEnrollingFactorId('');
                      setSharedSecret('');
                      setQrCode('');
                      setCode('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {verifiedTotp && (
              <button
                className="erp-button danger"
                disabled={busy}
                onClick={() => void disableFactor(verifiedTotp.id)}
              >
                Disable authenticator
              </button>
            )}
          </>
        )}
      </section>

      <form className="erp-card" onSubmit={changePassword}>
        <h2>Change password</h2>
        <div className="erp-fields">
          <Field label="New password">
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Field>
          <Field label="Confirm new password">
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </Field>
        </div>
        <button className="erp-button mt-4" disabled={busy}>
          Change password
        </button>
      </form>

      <section className="erp-card">
        <h2>Other signed-in sessions</h2>
        <p className="text-sm text-slate-600">
          Sign out from all other devices and browsers while keeping this session active.
        </p>
        <button
          className="erp-button secondary mt-4"
          disabled={busy}
          onClick={() => void revokeOtherSessions()}
        >
          Sign out other sessions
        </button>
      </section>
    </div>
  );
}
