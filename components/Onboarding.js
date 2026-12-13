'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Upload, LayoutTemplate, WandSparkles, Palette, Share2, Sparkles, X } from 'lucide-react';
import { Spinner } from './ui';

// A tour for your first visit. I remember in this browser if you have seen it.
const key = (userId) => `framed:onboarded:${userId}`;
export const hasSeenTour = (userId) => { try { return localStorage.getItem(key(userId)) === '1'; } catch { return true; } };
export const markTourSeen = (userId) => { try { localStorage.setItem(key(userId), '1'); } catch {} };

// The five steps of the tour.
const STEPS = [
  { icon: Sparkles, title: 'Welcome to Framed', text: 'Turn photos of your art and crafts into a portfolio page you can share. No code, and it takes a few minutes.', visual: 'welcome' },
  { icon: Upload, title: 'Upload your work', text: 'Open a design and drop in photos of your pieces. Add a title, a short story or a tag to each one.', visual: 'upload' },
  { icon: LayoutTemplate, title: 'Pick a look', text: 'Choose a layout, or press Auto-design and Framed picks a style that suits your photos.', visual: 'layout' },
  { icon: Palette, title: 'Make it yours', text: 'Pick fonts and colours, use your own photo or emojis as the background, and drag text, stickers and pictures anywhere with the Add tab.', visual: 'style' },
  { icon: Share2, title: 'Share your link', text: 'Press Share, turn on Public link and copy it. Post it in your bio or send it to friends, family and teachers.', visual: 'share' }
];

// You can use the arrow keys to move and Escape to skip.
export default function Onboarding({ user, onClose, onStart, canStart }) {
  const [i, setI] = useState(0);
  const [starting, setStarting] = useState(false);
  const nextRef = useRef(null);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  const finish = () => { markTourSeen(user.id); onClose(); };
  const start = async () => { markTourSeen(user.id); setStarting(true); await onStart(); };

  useEffect(() => { nextRef.current?.focus(); }, [i]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') finish();
      if (e.key === 'ArrowRight' && !last) setI((n) => n + 1);
      if (e.key === 'ArrowLeft' && i > 0) setI((n) => n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const Icon = step.icon;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/45 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text" className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        {!last && (
          <button type="button" onClick={finish} className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-[13px] font-semibold text-zinc-600 backdrop-blur hover:bg-white hover:text-zinc-900">
            Skip<X className="h-3.5 w-3.5" />
          </button>
        )}
        <Visual kind={step.visual} name={user.display_name || user.username} key={step.visual} />
        <div className="px-6 pb-6 pt-5 sm:px-8">
          <div className="flex items-center gap-2 text-[12px] font-bold text-leaf-700">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-leaf-50"><Icon className="h-3.5 w-3.5" /></span>
            {i === 0 ? 'Quick tour' : `Step ${i} of ${STEPS.length - 1}`}
          </div>
          <h2 id="tour-title" className="m-0 mt-2 font-display text-2xl font-semibold">{step.title}</h2>
          <p id="tour-text" className="m-0 mt-2 text-[15px] leading-relaxed text-zinc-600">{step.text}</p>

          <div className="mt-6 flex items-center justify-between gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              {STEPS.map((_, n) => <span key={n} className={`h-2 rounded-full transition-all ${n === i ? 'w-6 bg-leaf-600' : 'w-2 bg-zinc-200'}`} />)}
            </div>
            <div className="flex items-center gap-2">
              {i > 0 && (
                <button type="button" onClick={() => setI(i - 1)} className="flex items-center gap-1.5 rounded-xl px-3 py-2.5 font-semibold text-zinc-600 hover:bg-zinc-100">
                  <ArrowLeft className="h-4 w-4" />Back
                </button>
              )}
              {!last ? (
                <button ref={nextRef} type="button" onClick={() => setI(i + 1)} className="flex items-center gap-1.5 rounded-xl bg-leaf-600 px-4 py-2.5 font-semibold text-white hover:bg-leaf-700">
                  {i === 0 ? "Let's go" : 'Next'}<ArrowRight className="h-4 w-4" />
                </button>
              ) : canStart ? (
                <>
                  <button type="button" onClick={finish} className="rounded-xl px-3 py-2.5 font-semibold text-zinc-600 hover:bg-zinc-100">Later</button>
                  <button ref={nextRef} type="button" onClick={start} disabled={starting} className="flex items-center gap-1.5 rounded-xl bg-leaf-600 px-4 py-2.5 font-semibold text-white hover:bg-leaf-700 disabled:opacity-70">
                    {starting ? <Spinner className="h-4 w-4" /> : <WandSparkles className="h-4 w-4" />}Make my first portfolio
                  </button>
                </>
              ) : (
                <button ref={nextRef} type="button" onClick={finish} className="rounded-xl bg-leaf-600 px-4 py-2.5 font-semibold text-white hover:bg-leaf-700">Done</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// I drew each step with shapes, so it loads instantly.
function Visual({ kind, name }) {
  const tile = 'rounded-xl bg-white shadow-sm ring-1 ring-zinc-900/5';
  return (
    <div className="tour-pop relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-leaf-50 via-leaf-100 to-leaf-200" aria-hidden="true">
      <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/40" />
      <div className="absolute -bottom-12 -right-6 h-36 w-36 rounded-full bg-leaf-300/30" />
      {kind === 'welcome' && (
        <div className="relative flex items-end gap-3">
          <div className={`${tile} h-24 w-20 -rotate-6 bg-gradient-to-br from-amber-200 to-rose-300`} />
          <div className={`${tile} flex h-32 w-28 flex-col justify-end p-2.5`}>
            <span className="h-2 w-14 rounded-full bg-leaf-600" />
            <span className="mt-1.5 h-1.5 w-10 rounded-full bg-zinc-200" />
          </div>
          <div className={`${tile} h-24 w-20 rotate-6 bg-gradient-to-br from-sky-200 to-indigo-300`} />
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 font-display text-[13px] font-semibold text-leaf-800 shadow-sm">Hi {name}!</span>
        </div>
      )}
      {kind === 'upload' && (
        <div className="relative flex items-center gap-3">
          <div className="grid h-28 w-36 place-items-center rounded-2xl border-2 border-dashed border-leaf-400 bg-white/70 text-leaf-700">
            <div className="text-center"><Upload className="mx-auto h-6 w-6" /><span className="mt-1 block text-[11px] font-bold">Drop photos</span></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {['from-rose-200 to-orange-200', 'from-lime-200 to-emerald-300', 'from-violet-200 to-fuchsia-200', 'from-amber-100 to-yellow-300'].map((g) => <div key={g} className={`${tile} h-12 w-12 bg-gradient-to-br ${g}`} />)}
          </div>
        </div>
      )}
      {kind === 'layout' && (
        <div className="relative flex items-center gap-3">
          {[['grid-cols-2', 4], ['grid-cols-3', 6], ['grid-cols-1', 2]].map(([cols, n], k) => (
            <div key={k} className={`${tile} w-24 p-2 ${k === 1 ? 'scale-110 ring-2 ring-leaf-500' : 'opacity-80'}`}>
              <span className="block h-1.5 w-10 rounded-full bg-zinc-300" />
              <div className={`mt-2 grid ${cols} gap-1`}>{Array.from({ length: n }, (_, m) => <span key={m} className="h-6 rounded bg-leaf-100" />)}</div>
            </div>
          ))}
          <span className="absolute -bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-leaf-600 px-3 py-1 text-[12px] font-semibold text-white shadow"><WandSparkles className="h-3.5 w-3.5" />Auto-design</span>
        </div>
      )}
      {kind === 'style' && (
        <div className={`${tile} relative flex w-64 flex-col gap-2.5 p-3.5`}>
          <div className="flex items-center justify-between"><span className="font-display text-[15px] font-semibold">Aa</span><span className="text-[11px] text-zinc-400">Outfit</span></div>
          <div className="flex gap-2">{['bg-leaf-600', 'bg-rose-400', 'bg-amber-300', 'bg-sky-500', 'bg-zinc-900'].map((c, k) => <span key={c} className={`h-7 w-7 rounded-full ${c} ${k === 0 ? 'ring-2 ring-leaf-300 ring-offset-2' : ''}`} />)}</div>
          <div className="flex gap-2">{['bg-white', 'bg-leaf-50', 'bg-gradient-to-br from-rose-50 to-amber-50'].map((c) => <span key={c} className={`h-8 flex-1 rounded-lg ${c} ring-1 ring-zinc-200`} />)}</div>
        </div>
      )}
      {kind === 'share' && (
        <div className={`${tile} relative w-72 p-3.5`}>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold">Public link</span>
            <span className="relative h-5 w-9 rounded-full bg-leaf-600"><span className="absolute left-[18px] top-0.5 h-4 w-4 rounded-full bg-white" /></span>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-zinc-50 px-2.5 py-2 ring-1 ring-zinc-200">
            <span className="flex-1 truncate text-[12px] text-zinc-500">framed…/u/{(name || 'you').toLowerCase().replace(/\s+/g, '')}</span>
            <span className="rounded-md bg-leaf-600 px-2 py-0.5 text-[11px] font-semibold text-white">Copy</span>
          </div>
        </div>
      )}
    </div>
  );
}
