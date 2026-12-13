'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import PortfolioView from '@/components/PortfolioView';
import { SHOWCASES, showcaseById, showcaseDesign } from '@/lib/showcases';
import { TEMPLATES } from '@/lib/presets';

const LAYOUTS = TEMPLATES.filter((t) => t.id !== 'freeform');

// Here you can flip between the example artists and try other layouts.
export default function Example() {
  const [artist, setArtist] = useState('noor');
  const [template, setTemplate] = useState('');
  useEffect(() => {
    const a = new URLSearchParams(window.location.search).get('artist');
    if (a && SHOWCASES.some((s) => s.id === a)) setArtist(a);
  }, []);
  const pick = (id) => {
    setArtist(id); setTemplate('');
    window.history.replaceState(null, '', `/example?artist=${id}`);
    window.scrollTo({ top: 0 });
  };
  const s = showcaseById(artist);
  const design = showcaseDesign(artist, template ? { template } : {});
  return (
    <>
      <PortfolioView key={artist} design={design} avatar={s.avatar.url.replace('w=1200', 'w=300')} fill live />
      <div className="fixed inset-x-3 bottom-3 z-10 mx-auto flex max-w-3xl flex-wrap items-center gap-2 rounded-2xl bg-white/95 p-2 text-zinc-900 shadow-xl ring-1 ring-zinc-900/10 backdrop-blur">
        <div role="tablist" aria-label="Example artist" className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1">
          {SHOWCASES.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === artist} onClick={() => pick(x.id)}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-semibold ${x.id === artist ? 'bg-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'}`}>
              {x.craft}
            </button>
          ))}
        </div>
        <select value={template || design.template} onChange={(e) => setTemplate(e.target.value)} aria-label="Layout" className="rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-[14px]">
          {LAYOUTS.map((t) => <option key={t.id} value={t.id}>{t.label} layout</option>)}
        </select>
        <Link href="/login" className="ml-auto rounded-xl bg-zinc-900 px-4 py-2 text-[14px] font-semibold text-white hover:bg-zinc-700">Make yours</Link>
      </div>
      <p className="sr-only">Example portfolio for a made-up artist. Portraits are stock photos of models.</p>
    </>
  );
}
