'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import PortfolioView from '@/components/PortfolioView';
import store from '@/lib/store';
import { Spinner } from '@/components/ui';

// This is the page you share, one public portfolio.
export default function PublicDesign() {
  const { username, slug } = useParams();
  const [data, setData] = useState(undefined);

  useEffect(() => {
    store.getPublicDesign(decodeURIComponent(username).toLowerCase(), decodeURIComponent(slug)).then(setData).catch(() => setData(null));
  }, [username, slug]);

  useEffect(() => {
    if (data?.design) document.title = `${data.design.content.name || data.profile.display_name} · portfolio`;
  }, [data]);

  if (data === undefined) return <div className="grid h-dvh place-items-center text-leaf-600"><Spinner className="h-8 w-8" /></div>;
  if (!data) return <NotFound />;
  return (
    <>
      <PortfolioView design={data.design} fill avatar={data.profile?.avatar_url || ''} live />
      {data.design.theme?.credit !== false && <Link href="/" className="fixed bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 text-[13px] font-semibold text-zinc-800 shadow-lg ring-1 ring-zinc-900/5 backdrop-blur hover:text-leaf-700">
        <span className="h-2 w-2 rounded-full bg-leaf-500" />Made with Framed
      </Link>}
    </>
  );
}

// If it is private or the link is wrong, I show this.
function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-leaf-50 p-6 text-center">
      <div>
        <p className="m-0 font-display text-3xl font-semibold">This portfolio isn't here</p>
        <p className="mx-auto mt-2 max-w-sm text-zinc-600">It may be private, or the link may have a typo.</p>
        <Link href="/" className="mt-5 inline-block rounded-xl bg-leaf-600 px-5 py-3 font-semibold text-white">Make your own</Link>
      </div>
    </div>
  );
}
