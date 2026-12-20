import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { usePublicSiteQuery } from '../api/site';
import Brand from './Brand';
export default function Footer() {
  const { data } = usePublicSiteQuery(); const content = data?.content;
  return <footer className="yg-footer"><div className="yg-shell"><div className="yg-footer-top"><div className="yg-footer-brand"><Brand inverse />{content?.footerDescription && <p>{content.footerDescription}</p>}<span><ShieldCheck size={15} />Secure checkout with Razorpay</span></div>{(['FooterExplore', 'FooterCompany', 'Social'] as const).map(area => { const links = content?.navigation.filter(n => n.area === area && n.enabled) || []; return links.length > 0 && <div className="yg-footer-column" key={area}><h2>{area === 'FooterExplore' ? 'Explore' : area === 'FooterCompany' ? 'Information' : 'Follow us'}</h2>{links.map(n => <Link key={n.key} to={n.url}>{n.label}</Link>)}</div>; })}{content?.contactUrl && <div className="yg-footer-hello"><p>{content.contactHeadline}</p><Link to={content.contactUrl}>{content.contactLabel}</Link>{content.contactEmail && <span className="block mt-4 text-xs text-slate-300">{content.contactEmail}</span>}{content.contactPhone && <span className="block mt-1 text-xs text-slate-300">{content.contactPhone}</span>}</div>}</div><div className="yg-footer-bottom"><span>© {new Date().getFullYear()} {content?.brandName || 'YatraGenie'}. All rights reserved.</span><span>{content?.footerCaption}</span></div></div></footer>;
}
