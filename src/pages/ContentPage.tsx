import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { sbGetCmsPage } from '../api/supabaseCore';
import { errorMessage } from '../api/errors';
export default function ContentPage() {
  const { slug } = useParams(); const [page, setPage] = useState<{ title: string; content: string } | null>(null); const [error, setError] = useState('');
  useEffect(() => { let active = true; sbGetCmsPage(slug || 'about').then(data => { if (active) { setPage(data); setError(''); } }).catch(err => { if (active) setError(errorMessage(err)); }); return () => { active = false; }; }, [slug]);
  return <article className="max-w-3xl mx-auto px-5 py-12">{error ? <p role="alert" className="erp-error">{error}</p> : page ? <div className="erp-card !p-8 sm:!p-10"><h1 className="text-2xl sm:text-3xl font-bold text-[#13243b] tracking-tight mb-6">{page.title}</h1><div className="whitespace-pre-wrap leading-relaxed text-slate-600 text-sm sm:text-base">{page.content}</div></div> : <div className="yg-page-loader" role="status"><span className="yg-spinner" aria-hidden="true" />Loading page…</div>}</article>;
}
