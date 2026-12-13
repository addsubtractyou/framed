'use client';
import { useRef, useState } from 'react';
import { Upload, Sparkles, Trash2, Plus, X, ImagePlus, Wand2, Check, Copy, ArrowUp, ArrowDown, Bold, Italic, AlignLeft, AlignCenter, AlignRight, Type, Smile, Shapes, Image as ImageIcon, Camera } from 'lucide-react';
import { ACCENTS, BACKGROUNDS, FONTS, FRAMES, HEADING_SIZES, PRESETS, SPACING, TEMPLATES, byId } from '@/lib/presets';
import { CANVAS_HEIGHTS, CANVAS_PLACES, EMOJI_BACKGROUNDS, SHAPES, STICKERS, SWATCHES, customBackground, newImage, newShape, newSticker, newText, seedCanvas, safeImage } from '@/lib/canvas';
import { FONT_GROUPS, FONT_LIST } from '@/lib/fonts';
import store from '@/lib/store';
import Avatar from '@/components/Avatar';
import { Field, Segmented, Toggle, SectionLabel, Spinner, inputCls } from '@/components/ui';
import TemplateThumb from './TemplateThumb';
import FrameDeco from '@/components/FrameDeco';
import { CANVAS_FRAMES, DECO_FRAMES, FRAME_EMOJIS } from '@/lib/frames';
import { SHADERS, shaderDef, shaderSettings, shaderStill } from '@/lib/shaders';
import ShaderBackground from '@/components/ShaderBackground';
import { useMovingPreviews } from '@/lib/motionPref';
import { LINK_STYLES, detectPlatform, iconColor } from '@/lib/social';
import SocialIcon from '@/components/SocialIcon';
import { STOCK_CATEGORIES, stockIn, thumb } from '@/lib/stock';

// Two shortcuts I use to change the theme or the text.
const setTheme = (update, patch) => update((d) => ({ ...d, theme: { ...d.theme, ...patch } }));
const setContent = (update, patch) => update((d) => ({ ...d, content: { ...d.content, ...patch } }));

// Free stock photos to try layouts with.
function StockShelf({ onPick }) {
  const [open, setOpen] = useState(false);
  const [cat, setCat] = useState('all');
  const list = stockIn(cat);
  return (
    <div className="rounded-2xl border border-zinc-200">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left">
        <span>
          <span className="block text-[13px] font-bold text-zinc-800">Stock photos</span>
          <span className="block text-[12px] text-zinc-500">Free pictures to try layouts with</span>
        </span>
        <Plus className={`h-4 w-4 shrink-0 text-zinc-500 transition ${open ? 'rotate-45' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-zinc-100 p-3">
          <div className="-mx-1 mb-3 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Stock photo kind">
            {STOCK_CATEGORIES.map((c) => (
              <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[12px] font-semibold ${cat === c.id ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {list.map((p) => (
              <button key={p.id} type="button" onClick={() => onPick(p)} title={`Add ${p.title} (photo by ${p.credit.name})`} aria-label={`Add stock photo: ${p.title}`}
                className="group relative block aspect-square overflow-hidden rounded-xl bg-zinc-100 ring-2 ring-transparent transition hover:ring-leaf-300">
                <img src={thumb(p.url)} alt="" loading="lazy" className="h-full w-full object-cover" draggable={false}
                  onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }} />
                <span className="absolute inset-x-0 bottom-0 hidden bg-black/55 px-1 py-0.5 text-[10px] font-semibold text-white group-hover:block">Add</span>
              </button>
            ))}
          </div>
          <p className="m-0 mt-2 text-[11px] text-zinc-500">Photos from Unsplash, free to use. Photographers are listed on the Credits page.</p>
        </div>
      )}
    </div>
  );
}

// Upload your art and choose which frame it goes in.
export function UploadPanel({ doc, update, uploading, onUpload, onSamples, onStock, selectedSlot, setSelectedSlot, selectedImageId, setSelectedImageId, assign, removeImage, fillFrames }) {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const slotCount = byId(TEMPLATES, doc.template).slots;
  const placedAt = (id) => doc.slots.findIndex((s, i) => s === id && i < slotCount);
  const activeId = selectedSlot != null ? doc.slots[selectedSlot] : selectedImageId;
  const active = doc.images.find((im) => im.id === activeId);
  const editImage = (patch) => update((d) => ({ ...d, images: d.images.map((im) => (im.id === activeId ? { ...im, ...patch } : im)) }));
  const unplaced = doc.images.filter((im) => placedAt(im.id) < 0).length;
  const emptyFrames = doc.slots.slice(0, slotCount).filter((s) => !s).length;

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files?.length) onUpload([...e.dataTransfer.files]); }}
        className={`rounded-2xl border-2 border-dashed p-4 text-center transition ${drag ? 'border-leaf-500 bg-leaf-50' : 'border-leaf-200 bg-leaf-50/40'}`}>
        <button type="button" onClick={() => input.current?.click()} disabled={uploading > 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-leaf-600 px-4 py-2.5 text-[15px] font-semibold text-white shadow-sm transition hover:bg-leaf-700 disabled:opacity-70">
          {uploading > 0 ? <><Spinner className="h-4 w-4" />Uploading {uploading}…</> : <><Upload className="h-4 w-4" />Upload artwork</>}
        </button>
        <p className="mt-2 text-[12px] text-zinc-500">or drag photos here or straight onto a frame</p>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { onUpload([...e.target.files]); e.target.value = ''; }} />
      </div>

      {selectedSlot != null && (
        <div className="rounded-2xl bg-zinc-900 p-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <p className="m-0 text-[13px] font-semibold">Frame {selectedSlot + 1} selected</p>
            <button type="button" onClick={() => setSelectedSlot(null)} aria-label="Close" className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
          </div>
          <p className="m-0 mt-0.5 text-[12px] text-white/70">Pick a piece below to put it in this frame.</p>
          {doc.slots[selectedSlot] && (
            <button type="button" onClick={() => assign(selectedSlot, null)} className="mt-2 rounded-lg bg-white/10 px-2.5 py-1 text-[12px] font-semibold hover:bg-white/20">Empty this frame</button>
          )}
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <SectionLabel>Your artwork ({doc.images.length})</SectionLabel>
          {unplaced > 0 && emptyFrames > 0 && (
            <button type="button" onClick={fillFrames} className="text-[12px] font-semibold text-leaf-700 hover:underline">Fill empty frames</button>
          )}
        </div>
        {doc.images.length === 0 ? (
          <div className="rounded-2xl bg-zinc-50 p-4 text-center">
            <ImagePlus className="mx-auto h-7 w-7 text-zinc-400" />
            <p className="m-0 mt-2 text-[13px] text-zinc-600">Nothing here yet. Upload photos of your work, or try it out with sample art.</p>
            <button type="button" onClick={onSamples} className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[13px] font-semibold text-zinc-800 hover:border-leaf-400">
              <Sparkles className="h-4 w-4 text-leaf-600" />Use sample artwork
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {doc.images.map((im) => {
              const at = placedAt(im.id);
              const on = im.id === activeId;
              return (
                <div key={im.id} className="group relative">
                  <button type="button" draggable
                    onDragStart={(e) => { e.dataTransfer.setData('application/x-framed', JSON.stringify({ type: 'image', id: im.id })); e.dataTransfer.effectAllowed = 'move'; }}
                    onClick={() => (selectedSlot != null ? assign(selectedSlot, im.id) : setSelectedImageId(on ? null : im.id))}
                    title={im.title || 'Artwork'}
                    className={`relative block aspect-square w-full overflow-hidden rounded-xl bg-zinc-100 ring-2 transition ${on ? 'ring-leaf-500' : 'ring-transparent hover:ring-leaf-300'}`}>
                    <img src={im.url} alt={im.title || 'Artwork'} className="h-full w-full object-cover" draggable={false} />
                    <span className={`absolute bottom-1 left-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${at >= 0 ? 'bg-leaf-600 text-white' : 'bg-white/90 text-zinc-600'}`}>
                      {at >= 0 ? `Frame ${at + 1}` : 'Not placed'}
                    </span>
                  </button>
                  <button type="button" onClick={() => removeImage(im.id)} aria-label={`Delete ${im.title || 'artwork'}`}
                    className="absolute right-1 top-1 hidden rounded-md bg-white/90 p-1 text-zinc-600 shadow-sm hover:text-red-600 group-hover:block focus:block">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {onStock && <StockShelf onPick={onStock} />}

      {active && (
        <div className="space-y-3 rounded-2xl border border-zinc-200 p-3">
          <p className="m-0 text-[13px] font-bold text-zinc-800">Piece details</p>
          <Field label="Title"><input className={inputCls} value={active.title} onChange={(e) => editImage({ title: e.target.value })} placeholder="Name this piece" /></Field>
          <Field label="Short description"><input className={inputCls} value={active.caption} onChange={(e) => editImage({ caption: e.target.value })} placeholder="Materials, size, what inspired it" /></Field>
          <Field label="Tag (optional)">
            <input className={inputCls} value={active.price} maxLength={40} onChange={(e) => editImage({ price: e.target.value })} placeholder="Work in progress, gifted, $15" />
          </Field>
          <div className="flex flex-wrap gap-1.5">
            {['Work in progress', 'Gifted', 'Not for sale', 'For sale', 'Sold'].map((p) => (
              <button key={p} type="button" onClick={() => editImage({ price: p })} className={`rounded-full border px-2.5 py-1 text-[12px] font-semibold ${active.price === p ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>{p}</button>
            ))}
            {active.price && <button type="button" onClick={() => editImage({ price: '' })} className="rounded-full px-2.5 py-1 text-[12px] font-semibold text-zinc-500 hover:text-zinc-800">Clear</button>}
          </div>
        </div>
      )}
    </div>
  );
}

// Auto-design, presets, and layouts.
export function TemplatesPanel({ doc, update, onAuto }) {
  return (
    <div>
      <button type="button" onClick={onAuto}
        className="flex w-full items-center gap-3 rounded-2xl bg-gradient-to-br from-leaf-600 to-emerald-500 p-3.5 text-left text-white shadow-md shadow-leaf-600/20 transition hover:brightness-105">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/20"><Wand2 className="h-5 w-5" /></span>
        <span><span className="block text-[15px] font-bold">Auto-design</span><span className="block text-[12px] text-white/85">Pick a layout and look that fits your art</span></span>
      </button>

      <SectionLabel>Presets</SectionLabel>
      <div className="grid grid-cols-2 gap-2">
        {PRESETS.map((p) => {
          const bg = byId(BACKGROUNDS, p.theme.background);
          const font = byId(FONTS, p.theme.font);
          const on = doc.theme.background === p.theme.background && doc.theme.font === p.theme.font && doc.theme.accent === p.theme.accent;
          return (
            <button key={p.id} type="button" onClick={() => update((d) => ({ ...d, theme: { ...d.theme, ...p.theme, headingFont: '', bodyFont: '', textTone: 'auto', textColor: '', headingColor: '' } }))}
              className={`overflow-hidden rounded-xl border-2 text-left transition ${on ? 'border-leaf-500' : 'border-zinc-200 hover:border-zinc-300'}`}>
              <span className={`flex h-14 items-center justify-between px-3 ${bg.animated ? 'bg-animated' : ''} ${bg.dark ? 'text-white' : 'text-zinc-900'}`} style={{ background: bg.css }}>
                <span className="text-2xl leading-none" style={{ fontFamily: `"${font.heading}"` }}>Aa</span>
                <span className="h-4 w-4 rounded-full ring-2 ring-white/70" style={{ background: p.theme.accent }} />
              </span>
              <span className="block px-2.5 py-1.5 text-[12px] font-semibold text-zinc-700">{p.label}</span>
            </button>
          );
        })}
      </div>

      <SectionLabel>Layouts</SectionLabel>
      <div className="grid grid-cols-2 gap-2">
        {TEMPLATES.map((t) => (
          <button key={t.id} type="button" title={t.hint}
            onClick={() => update((d) => (t.id === 'freeform' && !(d.content.elements || []).length
              ? { ...d, template: t.id, content: { ...d.content, elements: seedCanvas(d) } }
              : { ...d, template: t.id }))}
            className={`overflow-hidden rounded-xl border-2 text-left transition ${doc.template === t.id ? 'border-leaf-500' : 'border-zinc-200 hover:border-zinc-300'}`}>
            <span className="block bg-zinc-50"><TemplateThumb id={t.id} /></span>
            <span className="block px-2.5 pt-1.5 text-[13px] font-semibold text-zinc-800">{t.label}</span>
            <span className="block px-2.5 pb-2 text-[11px] leading-snug text-zinc-500">{t.slots ? `${t.slots} frames` : 'Put things anywhere'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// Small pickers that the other panels share.
function ColorPick({ value, onChange, auto = false, swatches = SWATCHES, label }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      {auto && (
        <button type="button" onClick={() => onChange('')} title="Automatic"
          className={`h-7 rounded-full border px-2 text-[11px] font-semibold ${!value ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : 'border-zinc-200 text-zinc-500'}`}>Auto</button>
      )}
      {swatches.map((c) => (
        <button key={c} type="button" onClick={() => onChange(c)} aria-label={`Colour ${c}`}
          className={`h-7 w-7 rounded-full border border-black/10 ring-offset-2 transition ${value === c ? 'ring-2 ring-leaf-500' : 'hover:scale-110'}`} style={{ background: c }} />
      ))}
      <label className="relative h-7 w-7 cursor-pointer overflow-hidden rounded-full border-2 border-dashed border-zinc-300" title="Pick any colour">
        <input type="color" value={value || '#888888'} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label={`${label || 'Colour'}: pick any colour`} />
        <Plus className="pointer-events-none absolute inset-0 m-auto h-3.5 w-3.5 text-zinc-400" />
      </label>
    </div>
  );
}

function Slider({ label, value, min, max, step = 1, onChange, suffix = '' }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[12px] font-semibold text-zinc-600">{label}<span className="font-normal text-zinc-400">{Math.round(value * 10) / 10}{suffix}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="mt-1 w-full accent-[#147f53]" />
    </label>
  );
}

function FrameThumb({ id }) {
  const art = <div className="aspect-square w-full bg-gradient-to-br from-leaf-200 to-leaf-500" />;
  if (DECO_FRAMES.has(id)) return <div className="w-[58%] text-zinc-700">{<FrameDeco kind={id} seed={1} emoji="✨">{art}</FrameDeco>}</div>;
  const cls = {
    rounded: 'rounded-md', sharp: '', floating: 'rounded-md shadow-lg shadow-black/25',
    polaroid: 'border-[3px] border-b-[7px] border-white shadow', border: 'border-[3px] border-zinc-800', none: ''
  }[id] || '';
  return <span className={`block h-7 w-7 bg-gradient-to-br from-leaf-200 to-leaf-500 ${cls}`} />;
}

function FramePicker({ options, value, onChange }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {options.map((f) => (
        <button key={f.id} type="button" onClick={() => onChange(f.id)} aria-pressed={value === f.id} className="text-center">
          <span className={`grid aspect-square place-items-center overflow-hidden rounded-xl border-2 bg-zinc-50 transition ${value === f.id ? 'border-leaf-500' : 'border-zinc-200 hover:border-zinc-300'}`}>
            <FrameThumb id={f.id} />
          </span>
          <span className="mt-1 block text-[11px] font-medium leading-tight text-zinc-600">{f.label}</span>
        </button>
      ))}
    </div>
  );
}

function EmojiRow({ value, onChange, label = 'Corner emoji' }) {
  return (
    <div className="mt-3">
      <p className="m-0 mb-1.5 text-[12px] font-semibold text-zinc-600">{label}</p>
      <div className="flex flex-wrap gap-1">
        {FRAME_EMOJIS.map((e) => (
          <button key={e} type="button" onClick={() => onChange(e)} aria-pressed={(value || '✨') === e} aria-label={`Use ${e}`}
            className={`grid h-8 w-8 place-items-center rounded-lg text-lg transition ${(value || '✨') === e ? 'bg-leaf-100 ring-2 ring-leaf-500' : 'hover:bg-zinc-100'}`}>{e}</button>
        ))}
      </div>
    </div>
  );
}

function FontSelect({ value, onChange, label, defaultLabel = 'Match the page' }) {
  return (
    <select value={value || ''} onChange={(e) => onChange(e.target.value)} aria-label={label} className={inputCls} style={{ fontFamily: value ? `"${value}"` : undefined }}>
      <option value="">{defaultLabel}</option>
      {FONT_GROUPS.map((g) => (
        <optgroup key={g} label={g}>
          {FONT_LIST.filter((f) => f.group === g).map((f) => <option key={f.family} value={f.family} style={{ fontFamily: `"${f.family}"` }}>{f.family}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

function FontGrid({ value, onChange, sample }) {
  return (
    <div className="space-y-3">
      {FONT_GROUPS.map((g) => (
        <div key={g}>
          <p className="m-0 mb-1 text-[11px] font-semibold text-zinc-400">{g}</p>
          <div className="grid grid-cols-2 gap-1.5">
            {FONT_LIST.filter((f) => f.group === g).map((f) => (
              <button key={f.family} type="button" onClick={() => onChange(value === f.family ? '' : f.family)} aria-pressed={value === f.family} title={f.family}
                className={`truncate rounded-lg border-2 px-2 py-1.5 text-left transition ${value === f.family ? 'border-leaf-500 bg-leaf-50/60' : 'border-zinc-200 hover:border-zinc-300'}`}>
                <span className="block truncate text-[17px] leading-tight text-zinc-900" style={{ fontFamily: `"${f.family}"` }}>{sample}</span>
                <span className="block truncate text-[10px] text-zinc-500">{f.family}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// The choices for making your own background.
const BG_TYPES = [
  { id: 'color', label: 'Colour' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'image', label: 'Picture' },
  { id: 'emoji', label: 'Emoji' }
];
const PASTELS = ['#ffffff', '#fbf7ef', '#eefaf3', '#fdeef0', '#eaf4fd', '#f3e8ff', '#fef9c3', '#ffedd5', '#0f2e22', '#15161a', '#1e1b4b', '#7f1d1d'];
const TONES = [{ id: 'auto', label: 'Auto' }, { id: 'dark', label: 'Dark text' }, { id: 'light', label: 'Light text' }];

// Pick a moving shader, make your own, or use a ready one.
export function BackgroundsPanel({ doc, update }) {
  const t = doc.theme;
  const bg = { type: 'color', color: '#eefaf3', color2: '#e6f0ff', angle: 135, fit: 'cover', fade: 0.2, fadeTone: 'dark', emoji: '🌸', size: 'm', faded: true, ...(t.bg || {}) };
  const custom = t.background === 'custom';
  const setBg = (patch) => setTheme(update, { background: 'custom', bg: { ...bg, ...patch } });
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const uploadBg = async (file) => {
    if (!file || !file.type.startsWith('image/')) return setErr('Pick a JPG, PNG or WebP picture.');
    if (file.size > 15 * 1024 * 1024) return setErr('That picture is over 15 MB.');
    setBusy(true); setErr('');
    try { const { url } = await store.uploadImage(file); setBg({ type: 'image', url }); }
    catch (e) { setErr(e.message || 'Upload failed. Try again.'); }
    finally { setBusy(false); }
  };
  const groups = [
    ['Solid colours', BACKGROUNDS.filter((b) => !b.animated && !b.css.includes('gradient'))],
    ['Gradients and patterns', BACKGROUNDS.filter((b) => !b.animated && b.css.includes('gradient'))],
    ['Moving backgrounds', BACKGROUNDS.filter((b) => b.animated)]
  ];
  const preview = customBackground(bg);
  const isShader = t.background === 'shader';
  const sh = shaderSettings(t.shader);
  const shDef = shaderDef(sh.id);
  const setShader = (patch) => setTheme(update, { background: 'shader', shader: { ...sh, ...patch } });
  const [moving, setMoving] = useMovingPreviews();
  return (
    <div>
      <SectionLabel>Shader backgrounds</SectionLabel>
      <div className="grid grid-cols-3 gap-2">
        {SHADERS.map((d) => {
          const on = isShader && sh.id === d.id;
          const look = on ? sh : shaderSettings({ id: d.id });
          return (
            <button key={d.id} type="button" aria-pressed={on} className="group text-center"
              onClick={() => (on ? null : setTheme(update, { background: 'shader', shader: { id: d.id, speed: sh.speed, interactive: sh.interactive } }))}>
              <span data-shader-thumb={d.id} className={`relative block aspect-square overflow-hidden rounded-xl border-2 transition ${on ? 'border-leaf-500' : 'border-zinc-200 group-hover:border-zinc-300'}`} style={{ background: shaderStill(look) }}>
                {moving && <ShaderBackground shader={{ ...look, interactive: false }} live contained />}
                {on && <span className="absolute right-1 top-1 z-[1] grid h-5 w-5 place-items-center rounded-full bg-leaf-600 text-white"><Check className="h-3 w-3" /></span>}
              </span>
              <span className="mt-1 block truncate text-[11px] font-medium text-zinc-600">{d.label}</span>
            </button>
          );
        })}
      </div>
      {isShader && (
        <div className="mt-3 space-y-3 rounded-2xl border-2 border-leaf-500 p-3">
          {shDef.colors.map((label, i) => (
            <div key={label}>
              <p className="m-0 mb-1.5 text-[12px] font-semibold text-zinc-600">{label}</p>
              <ColorPick label={label} value={sh[`c${i + 1}`]} swatches={[...new Set([shDef.defaults[i], '#f472b6', '#a78bfa', '#38bdf8', '#34d399', '#fbbf24', '#f97316', '#111827', '#ffffff'])]} onChange={(c) => setShader({ [`c${i + 1}`]: c })} />
            </div>
          ))}
          <Slider label="Speed" value={Math.round(sh.speed * 100)} min={10} max={200} step={10} suffix="%" onChange={(v) => setShader({ speed: v / 100 })} />
          <Toggle checked={sh.interactive} onChange={(v) => setShader({ interactive: v })} label="React to the mouse" hint="Moves when visitors move or click" />
          <button type="button" onClick={() => setTheme(update, { background: 'shader', shader: { id: sh.id } })} className="text-[12px] font-semibold text-zinc-500 hover:text-zinc-800">Reset colours</button>
        </div>
      )}
      <div className="mt-3 rounded-2xl border border-zinc-200 p-3">
        <Toggle checked={moving} onChange={setMoving} label="Moving previews" hint="Animates these previews and your page while you edit. Turn off if the editor feels slow. Your public page still moves." />
      </div>
      <p className="mt-2 text-[12px] leading-snug text-zinc-500">Live effects from React Bits. They pause when the page is off screen and stay still for visitors who turn off motion.</p>

      <SectionLabel>Make your own</SectionLabel>
      <div className={`space-y-3 rounded-2xl border-2 p-3 ${custom ? 'border-leaf-500' : 'border-zinc-200'}`}>
        <div className="h-16 rounded-xl border border-black/10" style={{ background: preview.css }} aria-hidden="true" />
        <Segmented label="Background type" value={custom ? bg.type : ''} options={BG_TYPES} onChange={(v) => setBg({ type: v })} />
        {(bg.type === 'color' || bg.type === 'emoji' || bg.type === 'gradient') && (
          <div>
            <p className="m-0 mb-1.5 text-[12px] font-semibold text-zinc-600">{bg.type === 'gradient' ? 'First colour' : 'Colour'}</p>
            <ColorPick label="Background colour" value={bg.color} swatches={PASTELS} onChange={(c) => setBg({ color: c })} />
          </div>
        )}
        {bg.type === 'gradient' && (
          <>
            <div>
              <p className="m-0 mb-1.5 text-[12px] font-semibold text-zinc-600">Second colour</p>
              <ColorPick label="Second colour" value={bg.color2} swatches={['#e6f0ff', '#ffe1ec', '#fde68a', '#a7f3d0', '#c4b5fd', '#fca5a5', '#0e7490', '#4c1d95']} onChange={(c) => setBg({ color2: c })} />
            </div>
            <Slider label="Direction" value={bg.angle} min={0} max={360} step={5} suffix="°" onChange={(v) => setBg({ angle: v })} />
          </>
        )}
        {bg.type === 'image' && (
          <div className="space-y-3">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-[13px] font-semibold text-zinc-800 hover:border-leaf-400 disabled:opacity-60">
              {busy ? <><Spinner className="h-4 w-4" />Uploading…</> : <><Upload className="h-4 w-4" />{safeImage(bg.url) ? 'Change picture' : 'Upload a picture'}</>}
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { uploadBg(e.target.files?.[0]); e.target.value = ''; }} />
            {err && <p className="m-0 text-[12px] text-red-600">{err}</p>}
            {safeImage(bg.url) && (
              <>
                <Segmented label="Picture fit" value={bg.fit} options={[{ id: 'cover', label: 'Fill the page' }, { id: 'tile', label: 'Repeat' }]} onChange={(v) => setBg({ fit: v })} />
                <Slider label="Fade the picture" value={Math.round(bg.fade * 100)} min={0} max={85} step={5} suffix="%" onChange={(v) => setBg({ fade: v / 100 })} />
                <Segmented label="Fade colour" value={bg.fadeTone} options={[{ id: 'dark', label: 'Darker' }, { id: 'light', label: 'Lighter' }]} onChange={(v) => setBg({ fadeTone: v })} />
              </>
            )}
          </div>
        )}
        {bg.type === 'emoji' && (
          <div className="space-y-3">
            <div className="grid grid-cols-6 gap-1">
              {EMOJI_BACKGROUNDS.map((e) => (
                <button key={e} type="button" onClick={() => setBg({ emoji: e })} aria-pressed={bg.emoji === e}
                  className={`grid aspect-square place-items-center rounded-lg text-xl ${bg.emoji === e ? 'bg-leaf-100 ring-2 ring-leaf-500' : 'hover:bg-zinc-100'}`}>{e}</button>
              ))}
            </div>
            <Field label="Or type any emoji"><input className={inputCls} value={bg.emoji} maxLength={8} onChange={(e) => setBg({ emoji: e.target.value || '🌸' })} /></Field>
            <Segmented label="Emoji size" value={bg.size} options={[{ id: 's', label: 'Small' }, { id: 'm', label: 'Medium' }, { id: 'l', label: 'Large' }]} onChange={(v) => setBg({ size: v })} />
            <Toggle checked={bg.faded !== false} onChange={(v) => setBg({ faded: v })} label="Soft emoji" hint="Fades them so your art stands out" />
          </div>
        )}
      </div>

      <SectionLabel>Text colour on the background</SectionLabel>
      <Segmented label="Text colour" value={t.textTone || 'auto'} options={TONES} onChange={(v) => setTheme(update, { textTone: v })} />

      {groups.map(([label, list]) => (
        <div key={label}>
          <SectionLabel>{label}</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {list.map((b) => {
              const on = doc.theme.background === b.id;
              return (
                <button key={b.id} type="button" onClick={() => setTheme(update, { background: b.id })} aria-pressed={on}
                  className="group text-center">
                  <span className={`relative block aspect-square rounded-xl border-2 transition ${on ? 'border-leaf-500' : 'border-zinc-200 group-hover:border-zinc-300'} ${b.animated ? 'bg-animated' : ''}`} style={{ background: b.css }}>
                    {on && <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-leaf-600 text-white"><Check className="h-3 w-3" /></span>}
                  </span>
                  <span className="mt-1 block truncate text-[11px] font-medium text-zinc-600">{b.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <p className="mt-4 text-[12px] text-zinc-500">Moving backgrounds slowly shift colour, and stay still for visitors who turn off motion.</p>
    </div>
  );
}

// Use a font pair, or mix your own.
export function FontsPanel({ doc, update }) {
  const t = doc.theme;
  const [mix, setMix] = useState(!!(t.headingFont || t.bodyFont));
  const sample = doc.content.name || 'Your name';
  return (
    <div>
      <Segmented label="How to pick fonts" value={mix ? 'mix' : 'pairs'} options={[{ id: 'pairs', label: 'Font pairs' }, { id: 'mix', label: 'Mix your own' }]} onChange={(v) => setMix(v === 'mix')} />
      {!mix ? (
        <>
          <SectionLabel>Font pairs</SectionLabel>
          <div className="space-y-2">
            {FONTS.map((f) => {
              const on = t.font === f.id && !t.headingFont && !t.bodyFont;
              return (
                <button key={f.id} type="button" onClick={() => setTheme(update, { font: f.id, headingFont: '', bodyFont: '' })}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition ${on ? 'border-leaf-500 bg-leaf-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>
                  <span className="min-w-0">
                    <span className="block truncate text-[22px] leading-tight text-zinc-900" style={{ fontFamily: `"${f.heading}"` }}>{sample}</span>
                    <span className="mt-0.5 block text-[12px] text-zinc-500" style={{ fontFamily: `"${f.body}"` }}>{f.label} · {f.heading}{f.body !== f.heading ? ` + ${f.body}` : ''}</span>
                  </span>
                  {on && <Check className="h-4 w-4 shrink-0 text-leaf-600" />}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <SectionLabel>Heading font</SectionLabel>
          <FontGrid value={t.headingFont} sample={sample} onChange={(v) => setTheme(update, { headingFont: v })} />
          <SectionLabel>Body text font</SectionLabel>
          <FontGrid value={t.bodyFont} sample="Hello there" onChange={(v) => setTheme(update, { bodyFont: v })} />
        </>
      )}
      <SectionLabel>Heading size</SectionLabel>
      <Segmented label="Heading size" value={t.headingSize || 'm'} options={HEADING_SIZES} onChange={(v) => setTheme(update, { headingSize: v })} />
    </div>
  );
}

// Your name, bio, contact, and links.
export function TextPanel({ doc, update }) {
  const c = doc.content;
  const links = c.links || [];
  const setLink = (i, patch) => setContent(update, { links: links.map((l, j) => (j === i ? { ...l, ...patch } : l)) });
  return (
    <div className="space-y-4">
      <Field label="Your name or artist name"><input className={inputCls} value={c.name} maxLength={60} onChange={(e) => setContent(update, { name: e.target.value })} /></Field>
      <Field label="Tagline" hint={`${(c.tagline || '').length}/120`}><input className={inputCls} value={c.tagline} maxLength={120} onChange={(e) => setContent(update, { tagline: e.target.value })} placeholder="What do you make?" /></Field>
      <Field label="About you" hint={`${(c.about || '').length}/600`}>
        <textarea className={`${inputCls} min-h-28 resize-y`} value={c.about} maxLength={600} onChange={(e) => setContent(update, { about: e.target.value })} placeholder="How you got started, what you love making" />
      </Field>
      <Field label="Contact email or link"><input className={inputCls} value={c.contact} onChange={(e) => setContent(update, { contact: e.target.value })} placeholder="you@example.com" /></Field>
      <div className="rounded-xl bg-zinc-50 px-2.5 py-1">
        <Toggle checked={!!c.commissions} onChange={(v) => setContent(update, { commissions: v })} label="Taking requests" hint="Shows a badge so people know they can ask you to make something" />
      </div>
      <div>
        <SectionLabel>Links</SectionLabel>
        <p className="m-0 mb-2 text-[12px] text-zinc-500">Paste a link and Framed adds the app's icon, like Instagram or TikTok.</p>
        <div className="space-y-2">
          {links.map((l, i) => {
            const p = detectPlatform(l.url);
            return (
              <div key={i} className="flex items-center gap-1.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-700" title={l.url ? p.label : 'Paste a link'}>
                  <SocialIcon platform={p} className="h-4 w-4" color={l.url ? iconColor(p.hex, false) : null} />
                </span>
                <input className={inputCls} value={l.url} onChange={(e) => setLink(i, { url: e.target.value })} placeholder="instagram.com/you" aria-label="Link address" />
                <input className={`${inputCls} w-[34%]`} value={l.label} onChange={(e) => setLink(i, { label: e.target.value })} placeholder={l.url ? p.label : 'Name'} aria-label="Link name (optional)" />
                <button type="button" onClick={() => setContent(update, { links: links.filter((_, j) => j !== i) })} aria-label="Remove link" className="shrink-0 rounded-lg px-1.5 text-zinc-400 hover:text-red-600"><X className="h-4 w-4" /></button>
              </div>
            );
          })}
        </div>
        {links.length < 8 && (
          <button type="button" onClick={() => setContent(update, { links: [...links, { label: '', url: '' }] })} className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-leaf-700 hover:underline">
            <Plus className="h-4 w-4" />Add a link
          </button>
        )}
        {links.length > 0 && (
          <div className="mt-3 space-y-2">
            <Segmented label="How links look" value={doc.theme.linkStyle || 'both'} options={LINK_STYLES} onChange={(v) => setTheme(update, { linkStyle: v })} />
            {(doc.theme.linkStyle || 'both') !== 'names' && (
              <div className="rounded-xl bg-zinc-50 px-2.5 py-1">
                <Toggle checked={!!doc.theme.linkColors} onChange={(v) => setTheme(update, { linkColors: v })} label="App colours" hint="Show each icon in its app's own colour" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const FILTER_OPTIONS = [
  { id: 'none', label: 'None' }, { id: 'bw', label: 'Black and white' }, { id: 'warm', label: 'Warm' },
  { id: 'cool', label: 'Cool' }, { id: 'vivid', label: 'Vivid' }, { id: 'soft', label: 'Soft' }
];
const FILTER_CSS = { bw: 'grayscale(1)', warm: 'sepia(.35) saturate(1.2)', cool: 'hue-rotate(-12deg) saturate(.9) brightness(1.05)', vivid: 'saturate(1.5) contrast(1.08)', soft: 'contrast(.9) brightness(1.08) saturate(.85)' };

// Colours, frames, filters, and spacing.
export function StylePanel({ doc, update }) {
  const t = doc.theme;
  const sampleImg = doc.images[0]?.url;
  return (
    <div>
      <SectionLabel>Accent colour</SectionLabel>
      <div className="flex flex-wrap items-center gap-2">
        {ACCENTS.map((a) => (
          <button key={a} type="button" onClick={() => setTheme(update, { accent: a })} aria-label={`Accent ${a}`}
            className={`h-8 w-8 rounded-full ring-offset-2 transition ${t.accent === a ? 'ring-2 ring-leaf-500' : 'hover:scale-110'}`} style={{ background: a }} />
        ))}
        <label className="relative h-8 w-8 cursor-pointer overflow-hidden rounded-full border-2 border-dashed border-zinc-300" title="Custom colour">
          <input type="color" value={t.accent} onChange={(e) => setTheme(update, { accent: e.target.value })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Custom accent colour" />
          <Plus className="pointer-events-none absolute inset-0 m-auto h-4 w-4 text-zinc-400" />
        </label>
      </div>
      <SectionLabel>Frame style</SectionLabel>
      <FramePicker options={FRAMES} value={t.frame} onChange={(v) => setTheme(update, { frame: v })} />
      {t.frame === 'emoji' && <EmojiRow value={t.frameEmoji} onChange={(e) => setTheme(update, { frameEmoji: e })} />}
      {(t.frame === 'rounded' || t.frame === 'floating' || t.frame === 'emoji') && (
        <div className="mt-3 flex items-end gap-2">
          <div className="flex-1"><Slider label="Corner roundness" value={typeof t.radius === 'number' ? t.radius : 16} min={0} max={48} suffix="px" onChange={(v) => setTheme(update, { radius: v })} /></div>
          {typeof t.radius === 'number' && <button type="button" onClick={() => setTheme(update, { radius: null })} className="pb-1 text-[12px] font-semibold text-zinc-500 hover:text-zinc-800">Reset</button>}
        </div>
      )}
      <SectionLabel>Frame border</SectionLabel>
      <Segmented label="Frame border" value={t.border || 'none'} options={[{ id: 'none', label: 'None' }, { id: 'thin', label: 'Thin' }, { id: 'thick', label: 'Thick' }]} onChange={(v) => setTheme(update, { border: v })} />
      {t.border && t.border !== 'none' && (
        <div className="mt-2"><ColorPick label="Border colour" auto value={t.borderColor || ''} onChange={(c) => setTheme(update, { borderColor: c })} /></div>
      )}
      <SectionLabel>Picture filter</SectionLabel>
      <div className="grid grid-cols-3 gap-2">
        {FILTER_OPTIONS.map((f) => {
          const on = (t.filter || 'none') === f.id;
          return (
            <button key={f.id} type="button" onClick={() => setTheme(update, { filter: f.id })} aria-pressed={on} className="text-center">
              <span className={`block aspect-square overflow-hidden rounded-xl border-2 ${on ? 'border-leaf-500' : 'border-zinc-200 hover:border-zinc-300'}`}>
                {sampleImg
                  ? <img src={sampleImg} alt="" className="h-full w-full object-cover" style={{ filter: FILTER_CSS[f.id] || 'none' }} />
                  : <span className="block h-full w-full bg-gradient-to-br from-pink-300 via-amber-200 to-emerald-300" style={{ filter: FILTER_CSS[f.id] || 'none' }} />}
              </span>
              <span className="mt-1 block truncate text-[11px] font-medium text-zinc-600">{f.label}</span>
            </button>
          );
        })}
      </div>
      <SectionLabel>Button shape</SectionLabel>
      <Segmented label="Button shape" value={t.buttonStyle || 'pill'} options={[{ id: 'pill', label: 'Pill' }, { id: 'rounded', label: 'Soft' }, { id: 'square', label: 'Square' }, { id: 'outline', label: 'Outline' }]} onChange={(v) => setTheme(update, { buttonStyle: v })} />
      <SectionLabel>Spacing</SectionLabel>
      <Segmented label="Spacing" value={t.spacing} options={SPACING} onChange={(v) => setTheme(update, { spacing: v })} />
      <SectionLabel>Details</SectionLabel>
      <div className="space-y-1">
        <Toggle checked={t.captions !== false} onChange={(v) => setTheme(update, { captions: v })} label="Show titles and tags" />
        <Toggle checked={!!t.hoverZoom} onChange={(v) => setTheme(update, { hoverZoom: v })} label="Zoom on hover" hint="Pieces grow a little when visitors point at them" />
      </div>
    </div>
  );
}

// Page settings like your picture, text colours, and width.
export function SettingsPanel({ doc, update, user, openProfile }) {
  const t = doc.theme;
  return (
    <div>
      <SectionLabel>Profile picture</SectionLabel>
      <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 p-3">
        <Avatar user={user} size={52} />
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate text-[14px] font-semibold text-zinc-800">{user.display_name || user.username}</p>
          <button type="button" onClick={openProfile} className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-semibold text-leaf-700 hover:underline">
            <Camera className="h-3.5 w-3.5" />{user.avatar_url ? 'Change picture' : 'Add a picture'}
          </button>
        </div>
      </div>
      <div className="mt-2 rounded-xl bg-zinc-50 px-2">
        <Toggle checked={!!t.showAvatar} onChange={(v) => setTheme(update, { showAvatar: v })} label="Show my picture on this page" hint={user.avatar_url ? 'It goes next to your name' : 'Add a picture first'} />
      </div>

      <SectionLabel>Text colours</SectionLabel>
      <Segmented label="Text colour" value={t.textTone || 'auto'} options={TONES} onChange={(v) => setTheme(update, { textTone: v })} />
      <p className="m-0 mb-1.5 mt-3 text-[12px] font-semibold text-zinc-600">Heading colour</p>
      <ColorPick label="Heading colour" auto value={t.headingColor || ''} onChange={(c) => setTheme(update, { headingColor: c })} />
      <p className="m-0 mb-1.5 mt-3 text-[12px] font-semibold text-zinc-600">Body text colour</p>
      <ColorPick label="Body text colour" auto value={t.textColor || ''} onChange={(c) => setTheme(update, { textColor: c })} />

      <SectionLabel>Page width</SectionLabel>
      <Segmented label="Page width" value={t.width || 'normal'} options={[{ id: 'narrow', label: 'Narrow' }, { id: 'normal', label: 'Normal' }, { id: 'wide', label: 'Wide' }]} onChange={(v) => setTheme(update, { width: v })} />

      <SectionLabel>Footer</SectionLabel>
      <div className="rounded-xl bg-zinc-50 px-2">
        <Toggle checked={t.credit !== false} onChange={(v) => setTheme(update, { credit: v })} label={'Show "Made with Framed"'} />
      </div>
    </div>
  );
}

const TEXT_KINDS = [
  { id: 'heading', label: 'Heading', cls: 'text-[20px] font-bold' },
  { id: 'sub', label: 'Subheading', cls: 'text-[15px] font-semibold' },
  { id: 'note', label: 'Handwritten note', cls: 'text-[18px]', font: 'Caveat' },
  { id: 'body', label: 'Paragraph', cls: 'text-[13px]' }
];

// This shows the options for whatever you selected on the canvas.
function Inspector({ el, onElChange, removeEl, duplicateEl, moveLayer, setSelectedEl }) {
  const set = (patch) => onElChange(el.id, patch);
  const name = { text: 'Text', image: 'Picture', sticker: 'Sticker', shape: 'Shape' }[el.type] || 'Item';
  const iconBtn = 'grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-600 hover:border-leaf-400 hover:text-leaf-700';
  return (
    <div className="mb-5 space-y-3 rounded-2xl border-2 border-leaf-500 p-3">
      <div className="flex items-center justify-between">
        <p className="m-0 text-[13px] font-bold text-zinc-800">{name} selected</p>
        <button type="button" onClick={() => setSelectedEl(null)} className="rounded-lg px-2 py-1 text-[12px] font-semibold text-zinc-500 hover:bg-zinc-100">Done</button>
      </div>

      {el.type === 'text' && (
        <>
          <textarea className={`${inputCls} min-h-16 resize-y`} value={el.text} maxLength={500} onChange={(e) => set({ text: e.target.value })} aria-label="Text" />
          <FontSelect label="Font" value={el.font} onChange={(v) => set({ font: v })} defaultLabel={el.role === 'heading' ? 'Page heading font' : 'Page body font'} />
          <Slider label="Size" value={+el.size || 4} min={1} max={20} step={0.1} onChange={(v) => set({ size: v })} />
          <div className="flex gap-1.5">
            <button type="button" onClick={() => set({ bold: !el.bold })} aria-pressed={!!el.bold} className={`${iconBtn} ${el.bold ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : ''}`} aria-label="Bold"><Bold className="h-4 w-4" /></button>
            <button type="button" onClick={() => set({ italic: !el.italic })} aria-pressed={!!el.italic} className={`${iconBtn} ${el.italic ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : ''}`} aria-label="Italic"><Italic className="h-4 w-4" /></button>
            <span className="mx-1 w-px bg-zinc-200" />
            {[['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]].map(([a, Icon]) => (
              <button key={a} type="button" onClick={() => set({ align: a })} aria-pressed={el.align === a} className={`${iconBtn} ${el.align === a ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : ''}`} aria-label={`Align ${a}`}><Icon className="h-4 w-4" /></button>
            ))}
          </div>
          <div><p className="m-0 mb-1.5 text-[12px] font-semibold text-zinc-600">Colour</p><ColorPick label="Text colour" auto value={el.color || ''} onChange={(c) => set({ color: c })} /></div>
          <div><p className="m-0 mb-1.5 text-[12px] font-semibold text-zinc-600">Highlight</p><ColorPick label="Highlight" auto value={el.bg || ''} swatches={['#fde68a', '#bbf7d0', '#fbcfe8', '#bae6fd', '#ffffff', '#111111']} onChange={(c) => set({ bg: c })} /></div>
        </>
      )}

      {el.type === 'image' && (
        <>
          <p className="m-0 text-[12px] font-semibold text-zinc-600">Picture frame</p>
          <FramePicker options={CANVAS_FRAMES} value={el.frame || 'none'} onChange={(v) => set({ frame: v })} />
          {el.frame === 'emoji' && <EmojiRow value={el.frameEmoji} onChange={(e) => set({ frameEmoji: e })} />}
          {(!el.frame || el.frame === 'none' || el.frame === 'border' || el.frame === 'emoji') && <Slider label="Corner roundness" value={+el.radius || 0} min={0} max={100} onChange={(v) => set({ radius: v })} />}
          <Toggle checked={!!el.shadow} onChange={(v) => set({ shadow: v })} label="Shadow" />
          <select value={el.filter || 'none'} onChange={(e) => set({ filter: e.target.value })} aria-label="Picture filter" className={inputCls}>
            {FILTER_OPTIONS.map((f) => <option key={f.id} value={f.id}>{f.id === 'none' ? 'No filter' : f.label}</option>)}
          </select>
        </>
      )}

      {el.type === 'sticker' && <Slider label="Size" value={+el.size || 8} min={2} max={30} step={0.5} onChange={(v) => set({ size: v })} />}

      {el.type === 'shape' && (
        <>
          <div><p className="m-0 mb-1.5 text-[12px] font-semibold text-zinc-600">Colour</p><ColorPick label="Shape colour" value={el.color} onChange={(c) => set({ color: c })} /></div>
          {el.shape !== 'circle' && <Slider label="Height" value={Math.round((+el.ratio || 1) * 100)} min={el.shape === 'line' ? 1 : 10} max={200} onChange={(v) => set({ ratio: v / 100 })} suffix="%" />}
          {el.shape === 'rect' && <Slider label="Corner roundness" value={+el.radius || 0} min={0} max={100} onChange={(v) => set({ radius: v })} />}
        </>
      )}

      {el.type !== 'sticker' && <Slider label="Width" value={+el.w || 20} min={2} max={100} step={0.5} suffix="%" onChange={(v) => set({ w: v })} />}
      <Slider label="Turn" value={+el.rot || 0} min={-180} max={180} suffix="°" onChange={(v) => set({ rot: v })} />
      <Slider label="See-through" value={Math.round((1 - (el.opacity ?? 1)) * 100)} min={0} max={90} step={5} suffix="%" onChange={(v) => set({ opacity: 1 - v / 100 })} />

      <div className="flex flex-wrap gap-1.5 pt-1">
        <button type="button" onClick={() => moveLayer(el.id, 'up')} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-[12px] font-semibold text-zinc-700 hover:border-leaf-400"><ArrowUp className="h-3.5 w-3.5" />Forward</button>
        <button type="button" onClick={() => moveLayer(el.id, 'down')} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-[12px] font-semibold text-zinc-700 hover:border-leaf-400"><ArrowDown className="h-3.5 w-3.5" />Back</button>
        <button type="button" onClick={() => duplicateEl(el.id)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-[12px] font-semibold text-zinc-700 hover:border-leaf-400"><Copy className="h-3.5 w-3.5" />Copy</button>
        <button type="button" onClick={() => removeEl(el.id)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-[12px] font-semibold text-red-600 hover:border-red-300"><Trash2 className="h-3.5 w-3.5" />Delete</button>
      </div>
      <p className="m-0 text-[11px] text-zinc-400">Tip: arrow keys nudge it, Delete removes it, Ctrl+D copies it.</p>
    </div>
  );
}

// Add text, pictures, stickers, and shapes to the canvas.
export function AddPanel({ doc, update, uploading, selectedEl, setSelectedEl, addElement, onElChange, removeEl, duplicateEl, moveLayer, uploadToCanvas }) {
  const fileRef = useRef(null);
  const els = doc.content.elements || [];
  const el = els.find((x) => x.id === selectedEl);
  const cv = doc.content.canvas || {};
  const freeform = doc.template === 'freeform';
  const setCanvas = (patch) => setContent(update, { canvas: { ...cv, ...patch } });
  const tile = 'rounded-xl border border-zinc-200 bg-white transition hover:border-leaf-400 hover:bg-leaf-50/40';
  return (
    <div>
      {el && <Inspector {...{ el, onElChange, removeEl, duplicateEl, moveLayer, setSelectedEl }} />}

      {!freeform && !els.length && (
        <p className="m-0 mb-1 rounded-xl bg-leaf-50 px-3 py-2 text-[12px] text-leaf-800">Anything you add goes on a free canvas on your page, where you can drag it anywhere. Want a whole page like that? Pick Free canvas in Design.</p>
      )}

      <SectionLabel><span className="inline-flex items-center gap-1.5"><Type className="h-3.5 w-3.5" />Text</span></SectionLabel>
      <div className="grid grid-cols-2 gap-2">
        {TEXT_KINDS.map((k) => (
          <button key={k.id} type="button" onClick={() => addElement(newText(k.id))} className={`${tile} px-3 py-2.5 text-left`}>
            <span className={`block truncate text-zinc-900 ${k.cls}`} style={k.font ? { fontFamily: `"${k.font}"` } : undefined}>{k.label}</span>
          </button>
        ))}
      </div>

      <SectionLabel><span className="inline-flex items-center gap-1.5"><ImageIcon className="h-3.5 w-3.5" />Pictures</span></SectionLabel>
      <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading > 0}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-leaf-600 px-3 py-2 text-[14px] font-semibold text-white hover:bg-leaf-700 disabled:opacity-70">
        {uploading > 0 ? <><Spinner className="h-4 w-4" />Uploading…</> : <><Upload className="h-4 w-4" />Upload a picture</>}
      </button>
      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { uploadToCanvas([...e.target.files]); e.target.value = ''; }} />
      {doc.images.length > 0 && (
        <>
          <p className="m-0 mb-1.5 mt-2 text-[11px] text-zinc-500">Or click or drag one of your pieces onto the page</p>
          <div className="grid grid-cols-4 gap-1.5">
            {doc.images.map((im) => (
              <button key={im.id} type="button" draggable title={im.title || 'Artwork'}
                onDragStart={(e) => { e.dataTransfer.setData('application/x-framed', JSON.stringify({ type: 'image', id: im.id })); e.dataTransfer.effectAllowed = 'copy'; }}
                onClick={() => addElement(newImage(im))}
                className="aspect-square overflow-hidden rounded-lg bg-zinc-100 ring-2 ring-transparent hover:ring-leaf-400">
                <img src={im.url} alt={im.title || 'Artwork'} className="h-full w-full object-cover" draggable={false} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { const seed = seedCanvas(doc); seed.forEach((x) => addElement(x)); }}
            className={`${tile} mt-2 flex w-full items-center justify-center gap-2 px-3 py-2 text-[13px] font-semibold text-leaf-700`}>
            <Wand2 className="h-4 w-4" />Make a collage for me
          </button>
        </>
      )}

      <SectionLabel><span className="inline-flex items-center gap-1.5"><Smile className="h-3.5 w-3.5" />Stickers</span></SectionLabel>
      <div className="grid grid-cols-8 gap-0.5">
        {STICKERS.map((s) => (
          <button key={s} type="button" onClick={() => addElement(newSticker(s, { x: 30 + Math.random() * 40, y: 20 + Math.random() * 50 }))} aria-label={`Add ${s} sticker`}
            className="grid aspect-square place-items-center rounded-lg text-[20px] hover:bg-zinc-100">{s}</button>
        ))}
      </div>

      <SectionLabel><span className="inline-flex items-center gap-1.5"><Shapes className="h-3.5 w-3.5" />Shapes</span></SectionLabel>
      <div className="grid grid-cols-4 gap-2">
        {SHAPES.map((sh) => (
          <button key={sh.id} type="button" onClick={() => addElement(newShape(sh.id))} className={`${tile} grid aspect-square place-items-center`} aria-label={`Add ${sh.label}`} title={sh.label}>
            <span className={`block bg-leaf-300 ${sh.id === 'rect' ? 'h-6 w-8 rounded-md' : sh.id === 'circle' ? 'h-7 w-7 rounded-full' : sh.id === 'tape' ? 'h-2.5 w-9 -rotate-6 bg-pink-300/80' : 'h-0.5 w-9 bg-zinc-700'}`} />
          </button>
        ))}
      </div>

      <SectionLabel>Canvas</SectionLabel>
      <div className="space-y-2">
        {!freeform && <Segmented label="Where the canvas goes" value={cv.place === 'bottom' ? 'bottom' : 'top'} options={CANVAS_PLACES} onChange={(v) => setCanvas({ place: v })} />}
        <Segmented label="Canvas height" value={cv.height || (freeform ? 'xl' : 'm')} options={CANVAS_HEIGHTS} onChange={(v) => setCanvas({ height: v })} />
        {els.length > 0 && (
          <button type="button" onClick={() => { setContent(update, { elements: [] }); setSelectedEl(null); }} className="text-[12px] font-semibold text-red-600 hover:underline">Clear the canvas</button>
        )}
      </div>
    </div>
  );
}
