import { useParams, Link } from 'react-router-dom';
import { useSiteVersionQuery } from '../api/site';
import { enterpriseError } from '../api/enterprise';
import Home from './Home';
export default function SitePreview() { const { id = '' } = useParams(); const { data, error, isLoading } = useSiteVersionQuery(id); if (isLoading) return <p className="p-8" role="status">Loading editorial preview…</p>; if (error) return <p className="erp-error" role="alert">{enterpriseError(error)}</p>; return data && <><div className="erp-notice m-5">Homepage preview · version {data.version} · {data.state}. Header and footer show the current published revision. <Link to="/admin/site" className="underline">Return to editor</Link></div><Home previewContent={data.content} /></>; }
