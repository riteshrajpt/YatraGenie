import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { usePermissionsQuery, enterpriseError } from '../api/enterprise';
export default function PermissionGate({ permission, children }: { permission: string; children: ReactNode }) {
  const { data, isLoading, error, refetch } = usePermissionsQuery(undefined, { refetchOnMountOrArgChange: true });
  if (isLoading) return <p className="p-8" role="status">Checking staff access…</p>;
  if (error) return <div className="p-8" role="alert">{enterpriseError(error)} <button onClick={() => void refetch()}>Retry</button></div>;
  if (data?.requiresMfaSetup) return <p className="erp-notice m-8">Staff access requires an authenticator. <Link to="/account/security" className="underline">Set up account security</Link> before continuing.</p>;
  if (!data?.permissions.includes(permission)) return <p className="p-8" role="alert">Your current staff permissions do not allow this action.</p>;
  return children;
}
