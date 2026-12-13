'use client';
// This draws your whole page. The editor lets you click things, the public page is only for looking.
import { useState } from 'react';
import { ImagePlus, Mail } from 'lucide-react';
import { BACKGROUNDS, FONTS, TEMPLATES, byId } from '@/lib/presets';
import { CANVAS_HEIGHTS, customBackground, safeColor, safeImage } from '@/lib/canvas';
import { fontStack, isFont } from '@/lib/fonts';
import Canvas, { imageFilter } from './Canvas';
import EditText from './EditText';
import FrameDeco from './FrameDeco';
import ShaderBackground from './ShaderBackground';
import { DECO_FRAMES } from '@/lib/frames';
import { shaderIsDark, shaderSettings, shaderStill } from '@/lib/shaders';
import { detectPlatform, iconColor, isEmail, linkHref, linkLabel } from '@/lib/social';
import SocialIcon from './SocialIcon';

// I pick black or white text, whichever reads better on your accent colour.
function onColor(hex = '#147f53') {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(v.slice(0, 2), 16), g = parseInt(v.slice(2, 4), 16), b = parseInt(v.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 165 ? '#111111' : '#ffffff';
}

const safeUrl = (url) => {
  const u = (url || '').trim();
  if (!u) return '';
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
};

// The sizes and spacing you can choose from.
const H1 = {
  s: 'text-3xl @3xl:text-5xl',
  m: 'text-4xl @3xl:text-6xl',
  l: 'text-5xl @3xl:text-7xl'
};
const GAP = {
  compact: 'gap-2 @3xl:gap-3',
  normal: 'gap-3 @3xl:gap-6',
  airy: 'gap-5 @3xl:gap-10'
};
const MB = { compact: 'mb-2 @3xl:mb-3', normal: 'mb-3 @3xl:mb-6', airy: 'mb-5 @3xl:mb-10' };
const COLGAP = { compact: 'gap-x-2 @3xl:gap-x-3', normal: 'gap-x-3 @3xl:gap-x-6', airy: 'gap-x-5 @3xl:gap-x-10' };

// The title and tag under a picture.
function Caption({ ctx, img, inside = false }) {
  if (!img) return null;
  const edit = ctx.editable && ctx.onImageEdit;
  const title = (
    <EditText value={img.title || ''} editable={edit} onSave={(v) => ctx.onImageEdit(img.id, { title: v })} placeholder="Add a title" label="Piece title"
      className={`min-w-0 font-semibold ${inside ? '' : 'truncate'}`} />
  );
  const tag = img.price ? (inside
    ? <span className="shrink-0 text-xs opacity-60">{img.price}</span>
    : <span className="shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: 'color-mix(in srgb, var(--accent) 14%, transparent)', color: ctx.dark ? 'inherit' : 'var(--accent)' }}>{img.price}</span>) : null;
  return <>{title}{tag}</>;
}

// One picture frame. In the editor you can click it or drop art on it.
function Frame({ ctx, i, ratio = 'aspect-[4/5]', className = '' }) {
  const { design, editable, selectedSlot, onSlotClick, onSlotDrop, dark } = ctx;
  const [over, setOver] = useState(false);
  const [broken, setBroken] = useState(false);
  const img = ctx.slot(i);
  if (!img && !editable) return null;
  if (img && broken && !editable) return null;
  const t = design.theme;
  const deco = DECO_FRAMES.has(t.frame) ? t.frame : null;
  const polaroid = t.frame === 'polaroid';
  const shell = deco ? '' : {
    rounded: 'rounded-2xl overflow-hidden',
    sharp: 'overflow-hidden',
    polaroid: 'bg-white p-2.5 pb-3 shadow-lg shadow-black/15',
    floating: 'rounded-2xl overflow-hidden shadow-2xl shadow-black/25'
  }[t.frame] || 'rounded-2xl overflow-hidden';
  const tilt = polaroid ? (i % 2 ? 'rotate-[0.8deg]' : '-rotate-[0.8deg]') : '';
  const round = !deco && typeof t.radius === 'number' && !polaroid && t.frame !== 'sharp' ? { borderRadius: `${t.radius}px` } : null;
  const innerRound = deco === 'emoji' ? { borderRadius: typeof t.radius === 'number' ? `${t.radius}px` : '1rem' } : null;
  const bw = deco ? 0 : { thin: 2, thick: 6 }[t.border] || 0;
  const shellStyle = { ...(round || {}), ...(bw ? { border: `${bw}px solid ${safeColor(t.borderColor) || 'var(--accent)'}` } : {}) };
  const selected = editable && selectedSlot === i;
  const hasCaption = t.captions && img && (img.title || img.price || (editable && ctx.onImageEdit));
  const captionInside = polaroid || deco === 'scrapbook';

  const events = editable ? {
    onClick: (e) => { e.stopPropagation(); onSlotClick?.(i); },
    onDragOver: (e) => { e.preventDefault(); setOver(true); },
    onDragLeave: () => setOver(false),
    onDrop: (e) => { e.preventDefault(); setOver(false); onSlotDrop?.(i, e); },
    draggable: !!img,
    role: 'button',
    tabIndex: 0,
    'aria-label': img ? `Frame ${i + 1}: ${img.title || 'artwork'}. Press to change` : `Frame ${i + 1}: empty. Press to add art`,
    onKeyDown: (e) => { if (e.target !== e.currentTarget) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSlotClick?.(i); } },
    onDragStart: (e) => { e.dataTransfer.setData('application/x-framed', JSON.stringify({ type: 'slot', index: i })); e.dataTransfer.effectAllowed = 'move'; }
  } : {};

  const picture = (
    <div style={innerRound || undefined} className={`relative ${ratio} overflow-hidden ${polaroid || deco ? 'bg-zinc-100' : ''}`}>
      {img && !broken ? (
        <img src={img.url} alt={img.title || 'Artwork'} draggable={false} loading="lazy" style={{ filter: imageFilter(t.filter) }} onError={() => setBroken(true)}
          className={`absolute inset-0 h-full w-full object-cover ${t.hoverZoom ? 'transition duration-500 group-hover:scale-105' : ''}`} />
      ) : (
        <div style={round || innerRound || undefined} className={`absolute inset-0 flex flex-col items-center justify-center gap-1 border-2 border-dashed text-center text-xs font-medium ${dark && !deco && !polaroid ? 'border-white/30 bg-white/5 text-white/70' : 'border-zinc-300 bg-zinc-50/80 text-zinc-500'} ${t.frame === 'sharp' || polaroid || deco ? '' : 'rounded-2xl'}`}>
          <ImagePlus className="h-6 w-6 opacity-70" />
          <span>{img ? 'Picture missing' : `Frame ${i + 1}`}</span>
          <span className="opacity-70">Drop or click to add art</span>
        </div>
      )}
    </div>
  );
  const insideCaption = captionInside && hasCaption ? (
    <figcaption className="flex w-full items-baseline justify-between gap-2 px-1 text-sm text-zinc-800" style={{ fontFamily: 'var(--hf)' }}>
      <Caption ctx={ctx} img={img} inside />
    </figcaption>
  ) : null;

  return (
    <figure data-slot={i} className={`group relative m-0 ${tilt} ${className}`} {...events}>
      <div style={shellStyle} className={`${shell} ${editable ? 'cursor-pointer' : ''} transition ${selected ? 'outline outline-4 outline-offset-4 outline-emerald-500' : ''} ${over ? 'outline outline-4 outline-offset-4 outline-emerald-400/80' : ''}`}>
        {deco ? (
          <FrameDeco kind={deco} seed={i} emoji={t.frameEmoji} caption={deco === 'scrapbook' ? insideCaption : null}>{picture}</FrameDeco>
        ) : picture}
        {polaroid && insideCaption && <div className="pt-2">{insideCaption}</div>}
      </div>
      {!captionInside && hasCaption && (
        <figcaption className={`flex items-baseline justify-between gap-3 text-sm ${deco ? 'mt-4' : 'mt-2'}`}>
          <Caption ctx={ctx} img={img} />
        </figcaption>
      )}
    </figure>
  );
}

// Your links, shown as icons, names, or both.
function Links({ ctx, center = false }) {
  const links = (ctx.design.content.links || []).filter((l) => linkHref(l.url));
  if (!links.length) return null;
  const style = ctx.design.theme.linkStyle || 'both';
  const brand = !!ctx.design.theme.linkColors;
  const border = ctx.dark ? 'border-white/25' : 'border-black/15';
  return (
    <div className={`pf-links flex flex-wrap gap-2 ${center ? 'justify-center' : ''}`}>
      {links.map((l, i) => {
        const p = detectPlatform(l.url);
        const label = linkLabel(l);
        const color = brand ? iconColor(p.hex, ctx.dark) : null;
        const ext = !isEmail(l.url);
        const common = { href: linkHref(l.url), ...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {}) };
        if (style === 'icons') {
          return (
            <a key={i} {...common} aria-label={label} title={label}
              className={`pf-link inline-grid h-10 w-10 place-items-center rounded-full border transition hover:-translate-y-0.5 hover:opacity-80 ${border}`}>
              <SocialIcon platform={p} className="h-[18px] w-[18px]" color={color} />
            </a>
          );
        }
        return (
          <a key={i} {...common}
            className={`pf-link inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition hover:opacity-80 ${border}`}>
            {style !== 'names' && <SocialIcon platform={p} className="h-4 w-4 shrink-0" color={color} />}
            {label}
          </a>
        );
      })}
    </div>
  );
}

// These are the small parts that every layout shares.
function Badge({ ctx }) {
  if (!ctx.design.content.commissions) return null;
  return <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold pf-btn"><span className="h-1.5 w-1.5 rounded-full bg-current" />Taking requests</span>;
}

function Contact({ ctx }) {
  const c = ctx.design.content;
  if (!c.contact) return null;
  const href = c.contact.includes('@') ? `mailto:${c.contact}` : safeUrl(c.contact);
  return (
    <a href={href} className="pf-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition hover:opacity-90">
      <Mail className="h-4 w-4" />{c.commissions ? 'Ask me to make something' : 'Say hi'}
    </a>
  );
}

function Pic({ ctx, center = false }) {
  const url = ctx.design.theme.showAvatar ? safeImage(ctx.avatar) : '';
  if (!url) return null;
  return <img src={url} alt="" className={`block h-20 w-20 rounded-full object-cover shadow-md ring-4 @3xl:h-24 @3xl:w-24 ${ctx.dark ? 'ring-white/20' : 'ring-white'} ${center ? 'mx-auto' : ''}`} />;
}

function Name({ ctx, className = '' }) {
  const cls = `pf-h m-0 font-bold leading-[1.02] tracking-tight ${H1[ctx.design.theme.headingSize] || H1.m} ${className}`;
  return <EditText as="h1" {...ctx.text('name', 'Your name')} value={ctx.design.content.name || (ctx.editable ? '' : 'Your name')} className={cls} />;
}

function Tagline({ ctx, className = '' }) {
  const v = ctx.design.content.tagline;
  if (!v && !ctx.editable) return null;
  return <EditText as="p" {...ctx.text('tagline', 'Add a short line about your art')} className={`m-0 ${ctx.muted} ${className}`} />;
}

function Title({ ctx, field, fallback, className = '' }) {
  const v = ctx.design.content[field];
  return <EditText as="h2" {...ctx.text(field, fallback)} value={v || (ctx.editable ? '' : fallback)} placeholder={fallback} className={`pf-h m-0 font-bold ${className}`} />;
}

// The about section near the bottom.
function About({ ctx }) {
  const c = ctx.design.content;
  if (!c.about && !c.contact && !(c.links || []).length && !ctx.editable) return null;
  return (
    <section className="mt-14 grid gap-6 border-t pt-10 @3xl:grid-cols-[1fr_1.4fr]" style={{ borderColor: ctx.dark ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.1)' }}>
      <Title ctx={ctx} field="aboutTitle" fallback="About me" className="text-2xl @3xl:text-3xl" />
      <div className="space-y-5">
        {(c.about || ctx.editable) && <EditText as="p" multiline {...ctx.text('about', 'Write a little about you and what you make')} className={`m-0 whitespace-pre-line text-base leading-relaxed @3xl:text-lg ${ctx.muted}`} />}
        <Links ctx={ctx} />
        <Contact ctx={ctx} />
      </div>
    </section>
  );
}

function Footer({ ctx }) {
  return (
    <footer className={`mt-16 flex flex-wrap items-center justify-between gap-2 pb-2 text-xs ${ctx.muted}`}>
      <span>© {new Date().getFullYear()} {ctx.design.content.name}</span>
      {ctx.design.theme.credit !== false && <span>Made with Framed</span>}
    </footer>
  );
}

// Each layout arranges the same parts in its own way.
function Showcase({ ctx }) {
  const c = ctx.design.content;
  const s = ctx.design.theme.spacing;
  return (
    <>
      <nav className="flex flex-wrap items-center justify-between gap-3">
        <EditText {...ctx.text('name', 'Your name')} className="pf-h text-lg font-bold" />
        <div className="flex flex-wrap items-center gap-2"><Badge ctx={ctx} /><Links ctx={ctx} /></div>
      </nav>
      <section className="grid items-center gap-8 py-8 @3xl:grid-cols-[1.2fr_1fr] @3xl:gap-14 @3xl:py-14">
        <Frame ctx={ctx} i={0} ratio="aspect-[4/3]" />
        <div className="space-y-5">
          <Pic ctx={ctx} />
          <Name ctx={ctx} />
          <Tagline ctx={ctx} className="text-lg @3xl:text-xl" />
          <Contact ctx={ctx} />
        </div>
      </section>
      <div className="mb-5 flex items-end justify-between">
        <Title ctx={ctx} field="workTitle" fallback="Featured work" className="text-2xl @3xl:text-3xl" />
      </div>
      <div className={`grid grid-cols-2 @3xl:grid-cols-3 ${GAP[s] || GAP.normal}`}>
        {[1, 2, 3, 4, 5, 6].map((i) => <Frame key={i} ctx={ctx} i={i} ratio="aspect-square" />)}
      </div>
      <About ctx={ctx} />
    </>
  );
}

function Gallery({ ctx }) {
  const c = ctx.design.content;
  const s = ctx.design.theme.spacing;
  const ratios = ['aspect-[4/5]', 'aspect-square', 'aspect-[3/4]', 'aspect-[4/3]', 'aspect-square', 'aspect-[4/5]', 'aspect-[4/3]', 'aspect-[3/4]'];
  return (
    <>
      <header className="mx-auto max-w-3xl space-y-4 py-8 text-center @3xl:py-14">
        <Pic ctx={ctx} center />
        <div className="flex justify-center"><Badge ctx={ctx} /></div>
        <Name ctx={ctx} />
        <Tagline ctx={ctx} className="text-lg @3xl:text-xl" />
        <Links ctx={ctx} center />
      </header>
      <div className={`columns-2 @3xl:columns-3 ${COLGAP[s] || COLGAP.normal}`}>
        {ratios.map((r, i) => <Frame key={i} ctx={ctx} i={i} ratio={r} className={`break-inside-avoid ${MB[s] || MB.normal}`} />)}
      </div>
      <About ctx={ctx} />
    </>
  );
}

function Spotlight({ ctx }) {
  const c = ctx.design.content;
  return (
    <>
      <header className="space-y-4 py-8 @3xl:py-12">
        <Pic ctx={ctx} />
        <Badge ctx={ctx} />
        <Name ctx={ctx} className="max-w-4xl" />
        <Tagline ctx={ctx} className="max-w-2xl text-lg @3xl:text-xl" />
      </header>
      <Frame ctx={ctx} i={0} ratio="aspect-[16/9]" />
      <div className="mt-14 space-y-14 @3xl:mt-20 @3xl:space-y-20">
        {[1, 2, 3].map((i) => {
          const img = ctx.slot(i);
          if (!img && !ctx.editable) return null;
          return (
            <section key={i} className="grid items-center gap-6 @3xl:grid-cols-2 @3xl:gap-14">
              <Frame ctx={ctx} i={i} ratio="aspect-[4/3]" className={i % 2 ? '' : '@3xl:order-2'} />
              <div className="space-y-3">
                {img && ctx.editable && ctx.onImageEdit
                  ? <EditText as="h2" value={img.title || ''} editable onSave={(v) => ctx.onImageEdit(img.id, { title: v })} placeholder={`Piece ${i + 1}`} label="Piece title" className="pf-h m-0 text-2xl font-bold @3xl:text-4xl" />
                  : <h2 className="pf-h m-0 text-2xl font-bold @3xl:text-4xl">{img?.title || `Piece ${i + 1}`}</h2>}
                {img && ctx.editable && ctx.onImageEdit
                  ? <EditText as="p" multiline value={img.caption || ''} editable onSave={(v) => ctx.onImageEdit(img.id, { caption: v })} placeholder="Add a few words about this piece" label="Piece description" className={`m-0 text-base @3xl:text-lg ${ctx.muted}`} />
                  : img?.caption && <p className={`m-0 text-base @3xl:text-lg ${ctx.muted}`}>{img.caption}</p>}
                {img?.price && <p className="m-0 font-semibold pf-accent">{img.price}</p>}
              </div>
            </section>
          );
        })}
      </div>
      <About ctx={ctx} />
    </>
  );
}

function Minimal({ ctx }) {
  const c = ctx.design.content;
  const s = ctx.design.theme.spacing;
  return (
    <div className="grid gap-10 py-4 @3xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)] @3xl:gap-16 @3xl:py-10">
      <aside className="space-y-5 @3xl:sticky @3xl:top-8 @3xl:self-start">
        <Pic ctx={ctx} />
        <Badge ctx={ctx} />
        <Name ctx={ctx} />
        <Tagline ctx={ctx} className="text-lg" />
        {(c.about || ctx.editable) && <EditText as="p" multiline {...ctx.text('about', 'Write a little about you and what you make')} className={`m-0 whitespace-pre-line leading-relaxed ${ctx.muted}`} />}
        <Links ctx={ctx} />
        <Contact ctx={ctx} />
      </aside>
      <div className={`grid ${GAP[s] || GAP.normal}`}>
        {[0, 1, 2, 3, 4, 5].map((i) => <Frame key={i} ctx={ctx} i={i} ratio="aspect-[4/3]" />)}
      </div>
    </div>
  );
}

// This puts the free canvas on the page.
function Board({ ctx, freeform = false }) {
  const els = ctx.design.content.elements || [];
  if (!freeform && !els.length) return null;
  const cv = ctx.design.content.canvas || {};
  const ratio = byId(CANVAS_HEIGHTS, cv.height || (freeform ? 'xl' : 'm')).ratio;
  return (
    <div className={freeform ? 'py-2' : 'my-8 @3xl:my-12'}>
      <Canvas elements={els} ratio={ratio} editable={ctx.editable} dark={ctx.dark}
        selectedId={ctx.selectedEl} onSelect={ctx.onElSelect} onChange={ctx.onElChange} onDropOnto={ctx.onCanvasDrop} />
    </div>
  );
}

function Freeform({ ctx }) {
  return <Board ctx={ctx} freeform />;
}

const LAYOUTS = { showcase: Showcase, gallery: Gallery, spotlight: Spotlight, minimal: Minimal, freeform: Freeform };
const WIDTHS = { narrow: 'max-w-4xl', normal: 'max-w-6xl', wide: 'max-w-[90rem]' };

// I work out your colours, fonts, and background here, then draw the layout you picked.
export default function PortfolioView({ design, editable = false, selectedSlot = null, onSlotClick, onSlotDrop, fill = false, avatar = '', selectedEl = null, onElSelect, onElChange, onCanvasDrop, onTextEdit, onImageEdit, live = false }) {
  const t = design.theme || {};
  const preset = byId(BACKGROUNDS, t.background);
  const shader = t.background === 'shader' ? shaderSettings(t.shader) : null;
  const bg = shader ? { css: shaderStill(shader), dark: shaderIsDark(shader) } : t.background === 'custom' ? customBackground(t.bg) : preset;
  const font = byId(FONTS, t.font);
  const heading = t.headingFont && isFont(t.headingFont) ? t.headingFont : font.heading;
  const body = t.bodyFont && isFont(t.bodyFont) ? t.bodyFont : font.body;
  const dark = t.textTone === 'light' ? true : t.textTone === 'dark' ? false : !!bg.dark;
  const images = Object.fromEntries((design.images || []).map((im) => [im.id, im]));
  const template = byId(TEMPLATES, design.template);
  const textColor = safeColor(t.textColor);
  const headingColor = safeColor(t.headingColor);
  const ctx = {
    design, editable, selectedSlot, onSlotClick, onSlotDrop, dark, avatar,
    selectedEl, onElSelect, onElChange, onCanvasDrop, onImageEdit: editable ? onImageEdit : null,
    text: (field, placeholder) => ({ value: design.content[field] || '', editable: editable && !!onTextEdit, onSave: (v) => onTextEdit?.(field, v), placeholder, label: placeholder }),
    muted: textColor ? 'opacity-80' : dark ? 'text-white/75' : 'text-zinc-600',
    slot: (i) => (i < template.slots && design.slots[i] ? images[design.slots[i]] || null : null)
  };
  const Layout = LAYOUTS[template.id] || Showcase;
  const place = (design.content.canvas || {}).place === 'bottom' ? 'bottom' : 'top';
  const freeform = template.id === 'freeform';
  return (
    <div
      className={`@container relative isolate ${fill ? 'min-h-screen' : 'min-h-full'} ${bg.animated ? 'bg-animated' : ''} ${dark ? 'text-white' : 'text-zinc-900'} pf-bs-${t.buttonStyle || 'pill'}`}
      style={{
        background: bg.css,
        '--accent': t.accent || '#147f53',
        '--on-accent': onColor(t.accent),
        '--hf': fontStack(heading),
        ...(headingColor ? { '--hc': headingColor } : {}),
        ...(textColor ? { color: textColor } : {}),
        fontFamily: fontStack(body),
        fontSynthesis: 'none'
      }}
      onClick={editable ? () => { onSlotClick?.(null); onElSelect?.(null); } : undefined}
    >
      {shader && <ShaderBackground shader={shader} live={live} />}
      <div className={`relative z-[1] mx-auto ${WIDTHS[t.width] || WIDTHS.normal} px-5 py-6 @3xl:px-10 @3xl:py-10`}>
        {!freeform && place === 'top' && <Board ctx={ctx} />}
        <Layout ctx={ctx} />
        {!freeform && place === 'bottom' && <Board ctx={ctx} />}
        <Footer ctx={ctx} />
      </div>
    </div>
  );
}
