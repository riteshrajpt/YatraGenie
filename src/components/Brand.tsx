import { Link } from 'react-router-dom';
import { usePublicSiteQuery, siteMedia } from '../api/site';

export default function Brand({ inverse = false, onNavigate }: { inverse?: boolean; onNavigate?: () => void }) {
  const { data } = usePublicSiteQuery();
  const brand = data?.content;
  return <Link to="/" onClick={onNavigate} className={`yg-brand${inverse ? ' yg-brand--inverse' : ''}`} aria-label={`${brand?.brandName || 'YatraGenie'} home`}>
    <span className="yg-brand-mark" aria-hidden="true"><svg viewBox="0 0 44 44" fill="none"><path d="M11 12.5 21.8 33 33 12.5 22 18l-11-5.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M22 18v15" stroke="currentColor" strokeWidth="2" /><circle cx="33" cy="11" r="4" fill="#FFBA69" stroke="#2463EB" strokeWidth="2" /></svg></span>
    {brand?.logoUrl && <img className="yg-custom-logo" src={siteMedia(brand.logoUrl)} alt="" />}
    <span className="yg-brand-name">{brand?.brandName || 'YatraGenie'}<small>{brand?.tagline || ''}</small></span>
  </Link>;
}
