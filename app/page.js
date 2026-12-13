'use client';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Logo from '@/components/Logo';
import PortfolioView from '@/components/PortfolioView';
import ScaledPreview from '@/components/ScaledPreview';
import FrameDeco from '@/components/FrameDeco';
import { SHOWCASES, showcaseById, showcaseDesign } from '@/lib/showcases';
import { FRAMES } from '@/lib/frames';
import { byId, FONTS, TEMPLATES } from '@/lib/presets';
import { shaderDef } from '@/lib/shaders';

// The fonts and small helpers for the landing page.
const serif = { fontFamily: '"DM Serif Display", Georgia, serif' };
const hand = { fontFamily: 'Caveat, cursive' };
const small = (url, w = 500) => url.replace('w=1200', `w=${w}`);
const hide = (e) => { e.currentTarget.style.visibility = 'hidden'; };

// A small live preview of an example page.
function Preview({ id, width = 1100 }) {
  const s = showcaseById(id);
  return (
    <ScaledPreview width={width}>
      <PortfolioView design={showcaseDesign(id)} avatar={small(s.avatar.url, 240)} />
    </ScaledPreview>
  );
}

// A piece of tape for decoration.
function Tape({ className = '' }) {
  return <span aria-hidden className={`absolute z-10 h-7 w-24 bg-amber-200/80 shadow-sm ${className}`} style={{ clipPath: 'polygon(3% 0,97% 4%,100% 50%,96% 100%,2% 96%,0 50%)' }} />;
}

// This writes out which layout, frames, fonts, and background an example uses.
function recipe(s) {
  const t = s.design.theme;
  const bg = t.background === 'shader' ? `${shaderDef(t.shader.id).label} background` : 'cream paper';
  return `${byId(TEMPLATES, s.design.template).label} layout · ${byId(FRAMES, t.frame).label} frames · ${byId(FONTS, t.font).label} fonts · ${bg}`;
}

// One example card, with a link to open the full page.
function ExampleCard({ s, big = false }) {
  return (
    <figure className="group m-0 min-w-0">
      <Link href={`/example?artist=${s.id}`} className="block overflow-hidden rounded-xl bg-white shadow-[0_1px_0_rgba(0,0,0,.04),0_18px_40px_-18px_rgba(40,30,10,.35)] ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-1">
        <div className={big ? 'aspect-[4/3.3]' : 'aspect-[16/10]'}><Preview id={s.id} /></div>
      </Link>
      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-[22px] leading-tight" style={serif}>{s.design.content.name} <span className="text-zinc-500">· {s.craft}</span></span>
        <Link href={`/example?artist=${s.id}`} className="inline-flex items-center gap-1 text-[14px] font-semibold text-leaf-700 hover:underline">Open the page<ArrowUpRight className="h-4 w-4" /></Link>
        <span className="w-full text-[14px] text-zinc-500">{recipe(s)}</span>
      </figcaption>
    </figure>
  );
}

// The frames I show off, and the four steps for how it works.
const FRAME_SAMPLES = [
  ['washi', 'noor', 0], ['film', 'theo', 1], ['gold', 'ines', 0], ['emoji', 'noor', 2],
  ['scrapbook', 'theo', 4], ['stamp', 'ines', 4], ['pinned', 'noor', 3], ['sketch', 'ines', 2]
];

const STEPS = [
  ['Add your photos', 'Drop in pictures straight from your phone. Big files get shrunk, so the page still loads fast on data.'],
  ['Pick a look, or press Auto-design', 'Five layouts, fourteen frames, ten moving backgrounds and a long shelf of fonts. Auto-design picks a starting point if you would rather not.'],
  ['Click anything to change it', 'Your name, captions and prices are edited right on the page. Drag pieces between frames, or switch to the free canvas and place things anywhere.'],
  ['Share one link', 'Turn on your public page and put the link in your bio, on a craft-fair sign or in an email to a teacher.']
];

// The landing page, the first thing people see.
export default function Home() {
  const [noor, theo, ines] = SHOWCASES;
  return (
    <div className="min-h-dvh overflow-x-clip bg-[#f6f3ec] text-[#1b1b18]">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-[#f6f3ec]/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-1 sm:gap-2">
            <a href="#examples" className="hidden rounded-lg px-3 py-2 text-[14px] font-medium text-zinc-600 hover:text-zinc-900 md:block">Examples</a>
            <a href="#how" className="hidden rounded-lg px-3 py-2 text-[14px] font-medium text-zinc-600 hover:text-zinc-900 md:block">How it works</a>
            <Link href="/login" className="rounded-lg px-3 py-2 text-[14px] font-medium text-zinc-700 hover:text-zinc-900">Log in</Link>
            <Link href="/login" className="rounded-full bg-[#1b1b18] px-4 py-2 text-[14px] font-semibold text-white hover:bg-zinc-700">Make your page</Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-14 px-4 pb-24 pt-14 sm:px-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:items-center lg:pt-20">
        <div>
          <h1 className="m-0 text-[2.9rem] font-normal leading-[1.02] tracking-[-0.01em] sm:text-[4.2rem]" style={serif}>
            A Proper Home for Sharing Your Skills.
          </h1>
          <p className="m-0 mt-6 max-w-[34rem] text-[18px] leading-relaxed text-zinc-700">
            Upload photos of your pots, prints or paintings. Framed hangs them in a real layout, with washi tape, film strips or gold frames, and gives you one link for your bio. No code and no blank page.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/login" className="inline-flex items-center gap-2 rounded-full bg-[#1b1b18] px-6 py-3.5 font-semibold text-white hover:bg-zinc-700">Make your page<ArrowRight className="h-5 w-5" /></Link>
            <Link href="/example?artist=noor" className="inline-flex items-center gap-1.5 px-3 py-3.5 font-semibold underline decoration-leaf-500 decoration-2 underline-offset-[6px] hover:text-leaf-800">See Noor's page</Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[600px]">
          <div className="relative rotate-[1.2deg]">
            <Tape className="-top-3 left-8 -rotate-6" />
            <Tape className="-top-3 right-10 rotate-3" />
            <Link href="/example?artist=noor" aria-label="Open Noor Haddad's example page" className="block overflow-hidden rounded-lg bg-white shadow-[0_30px_60px_-25px_rgba(40,30,10,.45)] ring-1 ring-black/5">
              <div className="flex items-center gap-1.5 border-b border-black/5 bg-zinc-50 px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" /><span className="h-2.5 w-2.5 rounded-full bg-zinc-300" /><span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                <span className="ml-3 truncate rounded bg-white px-2 py-0.5 text-[11px] text-zinc-500 ring-1 ring-black/5">framed / noor / studio</span>
              </div>
              <div className="aspect-[4/3.6]"><Preview id="noor" /></div>
            </Link>
          </div>
          <div className="absolute -bottom-2 -left-4 w-[44%] -rotate-[5deg] sm:-left-10 lg:-bottom-6">
            <FrameDeco kind="film" seed={3}>
              <img src={small(theo.design.images[0].url, 500)} alt="Window seat, a night photo from Theo's example page" onError={hide} className="block aspect-[4/3] w-full object-cover" />
            </FrameDeco>
          </div>
          <p className="relative m-0 ml-auto mt-8 w-[min(13rem,50%)] rotate-[-3deg] text-[20px] leading-6 text-zinc-700 sm:text-[22px] lg:mt-14" style={hand}>
            ↖ a real Framed page, made with the same editor you get
          </p>
        </div>
      </section>

      {/* The examples, I made one bigger on purpose */}
      <section id="examples" className="scroll-mt-20 border-t border-black/5 bg-white/60 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="m-0 text-4xl font-normal leading-tight sm:text-5xl" style={serif}>Three made-up artists, three very different pages.</h2>
            <p className="m-0 mt-4 text-[17px] leading-relaxed text-zinc-600">Same tool, same photos-in, nothing custom coded. Open one and switch its layout to see how far a page can move.</p>
          </div>
          <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10">
            <ExampleCard s={theo} big />
            <div className="grid min-w-0 gap-12 lg:pt-16">
              <ExampleCard s={ines} />
              <ExampleCard s={noor} />
            </div>
          </div>
        </div>
      </section>

      {/* These are the real frames from the editor */}
      <section className="overflow-hidden py-24" aria-labelledby="frames-h">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="frames-h" className="m-0 max-w-xl text-4xl font-normal leading-tight sm:text-5xl" style={serif}>Frames with a bit of personality.</h2>
          <p className="m-0 mt-4 max-w-xl text-[17px] leading-relaxed text-zinc-600">Fourteen styles, from clean museum mats to tape, pins and emoji. Every piece can have its own.</p>
        </div>
        <div className="mx-auto mt-12 flex max-w-6xl snap-x gap-8 overflow-x-auto px-4 pb-6 pt-4 sm:px-6 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {FRAME_SAMPLES.map(([kind, who, i], n) => {
            const s = showcaseById(who);
            const im = s.design.images[i];
            return (
              <figure key={kind} className="m-0 w-[200px] shrink-0 snap-start lg:w-auto">
                <FrameDeco kind={kind} seed={n} emoji={['🌿', '✨', '🎨'][n % 3]} caption={kind === 'scrapbook' ? <span style={hand} className="text-[18px]">{im.title}</span> : null}>
                  <img src={small(im.url, 500)} alt={im.title} onError={hide} loading="lazy" className="block aspect-square w-full object-cover" />
                </FrameDeco>
                <figcaption className="mt-4 text-center text-[22px] text-zinc-700" style={hand}>{byId(FRAMES, kind).label}</figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      {/* How it works, as a numbered list */}
      <section id="how" className="scroll-mt-20 border-t border-black/5 bg-white/60 py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="m-0 text-4xl font-normal leading-tight sm:text-5xl" style={serif}>How it goes.</h2>
            <p className="m-0 mt-4 max-w-sm text-[17px] leading-relaxed text-zinc-600">Most people have a page they like within one sitting. You can keep as many designs as you want, one per hobby if you like.</p>
          </div>
          <ol className="m-0 list-none p-0">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[4.5rem_1fr] gap-4 border-t border-black/10 py-8 first:border-t-0 first:pt-0">
                <span className="text-[44px] leading-none text-leaf-700" style={serif}>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="m-0 text-[21px] font-semibold">{title}</h3>
                  <p className="m-0 mt-2 max-w-lg leading-relaxed text-zinc-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* A sticky note about why this exists */}
      <section className="px-4 py-24 sm:px-6">
        <div className="relative mx-auto max-w-xl -rotate-1 bg-[#fff8d6] px-8 pb-10 pt-12 shadow-[0_20px_40px_-20px_rgba(60,40,0,.35)]">
          <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
          <p className="m-0 text-[28px] leading-[1.25] text-zinc-800" style={hand}>
            Framed started at hack::peel 2026. Most portfolio builders are made for businesses selling things. This one is for people who make things, and want somewhere better than a camera roll to show them.
          </p>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-2xl bg-[#1b1b18] px-8 py-14 text-white sm:px-12 md:flex-row md:items-end">
          <h2 className="m-0 max-w-xl text-4xl font-normal leading-tight sm:text-5xl" style={serif}>Hang your first piece tonight.</h2>
          <Link href="/login" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-[#1b1b18] hover:bg-amber-50">Make your page<ArrowRight className="h-5 w-5" /></Link>
        </div>
      </section>

      <footer className="border-t border-black/5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-[14px] text-zinc-500 sm:px-6">
          <Logo small />
          <p className="m-0">Made for hack::peel 2026. Example artists are made up. Photos from Unsplash, moving backgrounds built on React Bits. <Link href="/credits" className="font-semibold text-leaf-700 hover:underline">Credits</Link></p>
        </div>
      </footer>
    </div>
  );
}
