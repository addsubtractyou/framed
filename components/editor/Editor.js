'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Undo2, Redo2, Monitor, Smartphone, Wand2, Eye, Share2, Copy, ExternalLink, X, Check,
  Upload as UploadIcon, LayoutTemplate, PaintBucket, Type, PenLine, SlidersHorizontal, CloudOff, Plus, Settings
} from 'lucide-react';
import ProfileDialog from '@/components/ProfileDialog';
import { newImage } from '@/lib/canvas';
import PortfolioView from '@/components/PortfolioView';
import store, { isDemo } from '@/lib/store';
import { SAMPLE_IMAGES } from '@/lib/samples';
import { TEMPLATES, byId, fillEmptySlots, uid } from '@/lib/presets';
import { autoDesign, readPhotos } from '@/lib/autodesign';
import { Spinner, Toggle } from '@/components/ui';
import { useMovingPreviews } from '@/lib/motionPref';
import { UploadPanel, TemplatesPanel, BackgroundsPanel, FontsPanel, TextPanel, StylePanel, AddPanel, SettingsPanel } from './Panels';

// The tools down the side, each with its own panel.
const TABS = [
  { id: 'upload', label: 'Upload', icon: UploadIcon, Panel: UploadPanel, title: 'Your artwork' },
  { id: 'add', label: 'Add', icon: Plus, Panel: AddPanel, title: 'Add to your page' },
  { id: 'templates', label: 'Design', icon: LayoutTemplate, Panel: TemplatesPanel, title: 'Layouts and presets' },
  { id: 'backgrounds', label: 'Background', icon: PaintBucket, Panel: BackgroundsPanel, title: 'Backgrounds' },
  { id: 'fonts', label: 'Fonts', icon: Type, Panel: FontsPanel, title: 'Fonts' },
  { id: 'text', label: 'Text', icon: PenLine, Panel: TextPanel, title: 'About you' },
  { id: 'style', label: 'Style', icon: SlidersHorizontal, Panel: StylePanel, title: 'Style' },
  { id: 'settings', label: 'Settings', icon: Settings, Panel: SettingsPanel, title: 'Page settings' }
];

const niceTitle = (name = '') => name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);

// The main editor, it holds your design and everything you can do to it.
export default function Editor({ initialDesign, user }) {
  const [doc, setDoc] = useState(initialDesign);
  const [tab, setTab] = useState(initialDesign.images.length ? 'templates' : 'upload');
  const [device, setDevice] = useState('desktop');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [uploading, setUploading] = useState(0);
  const [save, setSave] = useState('saved');
  const [toast, setToast] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [moving] = useMovingPreviews();
  const [selectedEl, setSelectedEl] = useState(null);
  const [me, setMe] = useState(user);
  const [profileOpen, setProfileOpen] = useState(false);
  const hist = useRef({ past: [], future: [], last: 0 });
  const docRef = useRef(doc);
  docRef.current = doc;
  const selectedElRef = useRef(null);
  selectedElRef.current = selectedEl;

  const toastTimer = useRef(null);
  const say = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Every change goes through here, so you can undo it.
  const update = useCallback((fn) => {
    setDoc((prev) => {
      const next = typeof fn === 'function' ? fn(prev) : fn;
      if (next === prev) return prev;
      const h = hist.current;
      const now = Date.now();
      if (now - h.last > 600) { h.past.push(prev); if (h.past.length > 80) h.past.shift(); }
      h.last = now;
      h.future = [];
      return next;
    });
  }, []);

  // Undo and redo.
  const undo = useCallback(() => {
    const h = hist.current;
    if (!h.past.length) return;
    h.future.push(docRef.current);
    h.last = 0;
    setDoc(h.past.pop());
  }, []);
  const redo = useCallback(() => {
    const h = hist.current;
    if (!h.future.length) return;
    h.past.push(docRef.current);
    h.last = 0;
    setDoc(h.future.pop());
  }, []);

  // I save automatically a moment after your last change.
  const first = useRef(true);
  const pending = useRef(null);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSave('saving');
    clearTimeout(pending.current);
    pending.current = setTimeout(async () => {
      pending.current = null;
      try { await store.saveDesign(docRef.current); setSave('saved'); }
      catch (e) { console.error(e); setSave('error'); }
    }, 700);
  }, [doc]);
  useEffect(() => () => {
    if (pending.current) { clearTimeout(pending.current); store.saveDesign(docRef.current).catch(() => {}); }
  }, []);
  useEffect(() => {
    const warn = (e) => { if (pending.current) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  // These help with the free canvas, like adding, copying, and layering items.
  const onTextEdit = useCallback((field, value) => update((d) => ({ ...d, content: { ...d.content, [field]: value } })), [update]);
  const onImageEdit = useCallback((id, patch) => update((d) => ({ ...d, images: d.images.map((im) => (im.id === id ? { ...im, ...patch } : im)) })), [update]);
  const setEls = useCallback((fn) => update((d) => ({ ...d, content: { ...d.content, elements: fn(d.content.elements || []) } })), [update]);
  const onElChange = useCallback((id, patch) => setEls((els) => els.map((el) => (el.id === id ? { ...el, ...patch } : el))), [setEls]);
  const addElement = useCallback((el) => {
    setEls((els) => [...els, el]);
    setSelectedEl(el.id);
    setTimeout(() => document.querySelector(`[data-el="${el.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
  }, [setEls]);
  const removeEl = useCallback((id) => { setEls((els) => els.filter((el) => el.id !== id)); setSelectedEl(null); }, [setEls]);
  const duplicateEl = useCallback((id) => {
    const src = (docRef.current.content.elements || []).find((el) => el.id === id);
    if (!src) return;
    addElement({ ...src, id: uid(), x: (+src.x || 0) + 3, y: (+src.y || 0) + 3 });
  }, [addElement]);
  const moveLayer = useCallback((id, dir) => setEls((els) => {
    const i = els.findIndex((el) => el.id === id);
    if (i < 0) return els;
    const next = [...els];
    const [el] = next.splice(i, 1);
    if (dir === 'top') next.push(el);
    else if (dir === 'bottom') next.unshift(el);
    else next.splice(Math.max(0, Math.min(next.length, i + (dir === 'up' ? 1 : -1))), 0, el);
    return next;
  }), [setEls]);
  const onElSelect = useCallback((id) => { setSelectedEl(id); if (id) { setTab('add'); setSelectedSlot(null); } }, []);

  // Keyboard shortcuts for undo, redo, delete, nudge, and copy.
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if (e.key === 'Escape') { setPreview(false); setShareOpen(false); setSelectedSlot(null); if (!typing) setSelectedEl(null); }
      if (typing) return;
      const sel = selectedElRef.current;
      if (sel && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); return removeEl(sel); }
      if (sel && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const step = e.shiftKey ? 2 : 0.5;
        const el = (docRef.current.content.elements || []).find((x) => x.id === sel);
        if (!el) return;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        return onElChange(sel, { x: (+el.x || 0) + dx, y: (+el.y || 0) + dy });
      }
      if (!(e.ctrlKey || e.metaKey)) return;
      if (sel && e.key.toLowerCase() === 'd') { e.preventDefault(); return duplicateEl(sel); }
      if (e.key.toLowerCase() !== 'z') return;
      e.preventDefault();
      e.shiftKey ? redo() : undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, removeEl, onElChange, duplicateEl]);

  const slotCount = byId(TEMPLATES, doc.template).slots;

  // This puts a picture in a frame. If it was already in another one, they swap.
  const assign = useCallback((i, id) => {
    update((d) => {
      const slots = [...d.slots];
      if (id) {
        const j = slots.findIndex((s, k) => s === id && k !== i);
        if (j >= 0) slots[j] = slots[i];
      }
      slots[i] = id;
      return { ...d, slots };
    });
    setSelectedSlot(null);
    if (id) setSelectedImageId(id);
  }, [update]);

  const addImages = useCallback((imgs, target = null) => {
    update((d) => {
      const slots = [...d.slots];
      const count = byId(TEMPLATES, d.template).slots;
      imgs.forEach((img, n) => {
        if (n === 0 && target != null) { slots[target] = img.id; return; }
        const free = slots.findIndex((s, k) => !s && k < count);
        if (free >= 0) slots[free] = img.id;
      });
      return { ...d, images: [...d.images, ...imgs], slots };
    });
  }, [update]);

  // Uploading pictures. I skip anything over 15 MB.
  const onUpload = useCallback(async (files, target = null) => {
    const list = files.filter((f) => f.type.startsWith('image/'));
    if (!list.length) return say('Those files are not pictures. Try JPG, PNG or WebP.');
    const big = list.filter((f) => f.size > 15 * 1024 * 1024);
    if (big.length) say('Some pictures are over 15 MB, so I skipped them.');
    setUploading((n) => n + list.length - big.length);
    let first = true;
    await Promise.all(list.filter((f) => !big.includes(f)).map(async (file) => {
      try {
        const { url, path } = await store.uploadImage(file);
        addImages([{ id: uid(), url, path, title: niceTitle(file.name), caption: '', price: '' }], first ? target : null);
        first = false;
      } catch (e) {
        console.error(e);
        say(`Couldn't upload ${file.name}. ${e.message || ''}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }));
  }, [addImages, say]);

  // This one uploads straight onto the free canvas.
  const uploadToCanvas = useCallback(async (files, at = {}) => {
    const list = files.filter((f) => f.type.startsWith('image/') && f.size <= 15 * 1024 * 1024);
    if (!list.length) return say('Pick a JPG, PNG or WebP picture under 15 MB.');
    setUploading((n) => n + list.length);
    await Promise.all(list.map(async (file, k) => {
      try {
        const { url, path } = await store.uploadImage(file);
        const img = { id: uid(), url, path, title: niceTitle(file.name), caption: '', price: '' };
        update((d) => ({ ...d, images: [...d.images, img] }));
        addElement(newImage(img, { x: Math.max(0, (at.x ?? 35) - 15 + k * 4), y: Math.max(0, (at.y ?? 25) - 10 + k * 4) }));
      } catch (e) {
        console.error(e);
        say(`Couldn't upload ${file.name}. ${e.message || ''}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }));
  }, [addElement, say, update]);

  const onCanvasDrop = (e, x, y) => {
    const files = [...(e.dataTransfer?.files || [])];
    if (files.length) return uploadToCanvas(files, { x, y });
    let data;
    try { data = JSON.parse(e.dataTransfer.getData('application/x-framed') || 'null'); } catch { data = null; }
    if (data?.type === 'image') {
      const img = docRef.current.images.find((im) => im.id === data.id);
      if (img) addElement(newImage(img, { x: Math.max(0, x - 15), y: Math.max(0, y - 10) }));
    }
  };

  const onSamples = () => {
    addImages(SAMPLE_IMAGES.map(({ url, title, caption, price }) => ({ id: uid(), url, path: null, title, caption, price })));
    say('Added 8 sample pieces. Swap them for your own any time.');
  };

  const onStock = (p) => {
    addImages([{ id: uid(), url: p.url, path: null, title: p.title, caption: '', price: '' }], selectedSlot);
    say(`Added "${p.title}". It's a free stock photo, so swap in your own work when you can.`);
  };

  const removeImage = (id) => {
    update((d) => ({ ...d, images: d.images.filter((im) => im.id !== id), slots: d.slots.map((s) => (s === id ? null : s)) }));
    if (selectedImageId === id) setSelectedImageId(null);
  };

  const [autoBusy, setAutoBusy] = useState(false);
  // Auto-design reads your photo colours, then picks a new look.
  const onAuto = async () => {
    if (!doc.images.length) { setTab('upload'); return say('Add some artwork first, then Auto-design can lay it out.'); }
    if (autoBusy) return;
    setAutoBusy(true);
    let read = { palette: null, each: [] };
    try { read = await readPhotos(doc.images); } catch {}
    update((d) => autoDesign(d, read));
    setAutoBusy(false);
    say(read.palette
      ? 'New look picked to match your photos\' colours. Press Auto-design again for another, or undo to go back.'
      : 'New look applied. Press Auto-design again for another, or undo to go back.');
  };

  // Clicking and dropping on frames.
  const onSlotClick = (i) => {
    setSelectedSlot(i);
    if (i != null) setSelectedEl(null);
    if (i != null) { setTab('upload'); setSelectedImageId(null); }
  };

  const onSlotDrop = (i, e) => {
    const files = [...(e.dataTransfer?.files || [])];
    if (files.length) return onUpload(files, i);
    let data;
    try { data = JSON.parse(e.dataTransfer.getData('application/x-framed') || 'null'); } catch { data = null; }
    if (!data) return;
    if (data.type === 'image') assign(i, data.id);
    if (data.type === 'slot' && data.index !== i) {
      update((d) => {
        const slots = [...d.slots];
        [slots[i], slots[data.index]] = [slots[data.index], slots[i]];
        return { ...d, slots };
      });
      setSelectedSlot(null);
    }
  };

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/u/${user.username}/${doc.slug}` : '';
  const current = TABS.find((t) => t.id === tab);
  const Panel = current.Panel;

  // The screen has a top bar, the tools, the panel, and your page.
  return (
    <div className="flex h-dvh flex-col bg-zinc-100 text-zinc-900">
      {/* Top bar */}
      <header className="z-20 flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-2 sm:px-3">
        <Link href="/dashboard" className="grid h-9 w-9 place-items-center rounded-xl text-zinc-600 hover:bg-zinc-100" aria-label="Back to my designs"><ArrowLeft className="h-5 w-5" /></Link>
        <input value={doc.title} onChange={(e) => update((d) => ({ ...d, title: e.target.value }))} aria-label="Design name"
          className="min-w-0 max-w-[14rem] flex-1 rounded-lg border border-transparent px-2 py-1 text-[15px] font-semibold outline-none hover:border-zinc-200 focus:border-leaf-500" />
        <span className="hidden items-center gap-1.5 text-[12px] text-zinc-500 sm:flex" aria-live="polite">
          {save === 'saving' && <><Spinner className="h-3 w-3" />Saving</>}
          {save === 'saved' && <><Check className="h-3.5 w-3.5 text-leaf-600" />Saved</>}
          {save === 'error' && <span className="flex items-center gap-1 text-red-600"><CloudOff className="h-3.5 w-3.5" />Not saved</span>}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={undo} disabled={!hist.current.past.length} className="hidden h-9 w-9 place-items-center rounded-xl text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 sm:grid" aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 className="h-[18px] w-[18px]" /></button>
          <button type="button" onClick={redo} disabled={!hist.current.future.length} className="hidden h-9 w-9 place-items-center rounded-xl text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 sm:grid" aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 className="h-[18px] w-[18px]" /></button>
          <div className="mx-1 hidden rounded-xl bg-zinc-100 p-0.5 md:flex" role="radiogroup" aria-label="Preview size">
            {[['desktop', Monitor, 'Computer'], ['phone', Smartphone, 'Phone']].map(([id, Icon, label]) => (
              <button key={id} type="button" role="radio" aria-checked={device === id} onClick={() => setDevice(id)} title={label}
                className={`grid h-8 w-9 place-items-center rounded-lg ${device === id ? 'bg-white text-leaf-700 shadow-sm' : 'text-zinc-500'}`}><Icon className="h-4 w-4" /></button>
            ))}
          </div>
          <button type="button" onClick={onAuto} aria-busy={autoBusy} className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-leaf-700 hover:bg-leaf-50 sm:flex">{autoBusy ? <Spinner className="h-4 w-4" /> : <Wand2 className="h-4 w-4" />}Auto-design</button>
          <button type="button" onClick={() => setPreview(true)} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-zinc-700 hover:bg-zinc-100"><Eye className="h-4 w-4" /><span className="hidden sm:inline">Preview</span></button>
          <div className="relative">
            <button type="button" onClick={() => setShareOpen((o) => !o)} aria-expanded={shareOpen}
              className="flex items-center gap-1.5 rounded-xl bg-leaf-600 px-3.5 py-2 text-[14px] font-semibold text-white shadow-sm hover:bg-leaf-700">
              <Share2 className="h-4 w-4" />{doc.published ? 'Shared' : 'Share'}
            </button>
            {shareOpen && (
              <div className="absolute right-0 top-12 z-30 w-[min(22rem,calc(100vw-1rem))] rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl">
                <div className="flex items-start justify-between">
                  <p className="m-0 text-[15px] font-bold">Share your portfolio</p>
                  <button type="button" onClick={() => setShareOpen(false)} aria-label="Close" className="-m-1 rounded-lg p-1 text-zinc-400 hover:text-zinc-700"><X className="h-4 w-4" /></button>
                </div>
                <div className="mt-2 rounded-xl bg-zinc-50 px-2">
                  <Toggle checked={doc.published} onChange={(v) => update((d) => ({ ...d, published: v }))} label="Public link" hint={doc.published ? 'Anyone with the link can see it' : 'Only you can see it right now'} />
                </div>
                {doc.published && (
                  <>
                    <div className="mt-3 flex gap-1.5">
                      <input readOnly value={shareUrl} onFocus={(e) => e.target.select()} aria-label="Share link" className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-[13px] text-zinc-700" />
                      <button type="button" onClick={() => navigator.clipboard?.writeText(shareUrl).then(() => say('Link copied'))} className="grid w-10 place-items-center rounded-xl border border-zinc-200 hover:border-leaf-400" aria-label="Copy link"><Copy className="h-4 w-4" /></button>
                      <a href={`/u/${user.username}/${doc.slug}`} target="_blank" rel="noreferrer" className="grid w-10 place-items-center rounded-xl border border-zinc-200 hover:border-leaf-400" aria-label="Open public page"><ExternalLink className="h-4 w-4" /></a>
                    </div>
                    {isDemo && <p className="m-0 mt-2 text-[12px] text-amber-700">Demo mode: this link only opens in this browser until Supabase is connected.</p>}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        {/* Icon rail */}
        <nav className="z-10 flex shrink-0 justify-around border-t border-zinc-200 bg-white md:w-[76px] md:flex-col md:justify-start md:gap-1 md:border-r md:border-t-0 md:py-2" aria-label="Editor tools">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id}
              className={`flex flex-1 flex-col items-center gap-1 px-1 py-2 text-[10.5px] font-semibold md:mx-1.5 md:flex-none md:rounded-xl md:py-2.5 ${tab === id ? 'text-leaf-700 md:bg-leaf-50' : 'text-zinc-500 hover:text-zinc-900 md:hover:bg-zinc-50'}`}>
              <Icon className="h-5 w-5" />{label}
            </button>
          ))}
        </nav>

        {/* Panel */}
        <aside className="thin-scroll max-h-[42dvh] shrink-0 overflow-y-auto border-zinc-200 bg-white px-4 pb-6 pt-4 md:max-h-none md:w-[320px] md:border-r">
          <h2 className="m-0 mb-4 font-display text-[18px] font-semibold">{current.title}</h2>
          <Panel {...{ doc, update, uploading, onUpload, onSamples, onStock, selectedSlot, setSelectedSlot, selectedImageId, setSelectedImageId, assign, removeImage, onAuto,
            selectedEl, setSelectedEl, addElement, onElChange, removeEl, duplicateEl, moveLayer, uploadToCanvas, user: me, openProfile: () => setProfileOpen(true) }}
            fillFrames={() => update((d) => fillEmptySlots(d))} />
        </aside>

        {/* Canvas */}
        <main className="thin-scroll relative min-h-0 flex-1 overflow-auto p-3 sm:p-6"
          onDragOver={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()}>
          <div className={`mx-auto overflow-clip bg-white shadow-xl shadow-zinc-900/10 ring-1 ring-zinc-900/5 transition-[max-width] duration-300 ${device === 'phone' ? 'max-w-[390px] rounded-[2rem]' : 'max-w-[1100px] rounded-2xl'}`}>
            <PortfolioView design={doc} editable selectedSlot={selectedSlot} onSlotClick={onSlotClick} onSlotDrop={onSlotDrop} avatar={me.avatar_url}
              selectedEl={selectedEl} onElSelect={onElSelect} onElChange={onElChange} onCanvasDrop={onCanvasDrop}
              onTextEdit={onTextEdit} onImageEdit={onImageEdit} live={moving} />
          </div>
          <p className="mx-auto mt-3 max-w-[1100px] text-center text-[12px] text-zinc-500">
            {slotCount === 0
              ? 'Drag anything to move it. Use the green corner to resize and the round handle to turn it. Click any text to type.'
              : <>Click any text to type over it. Click a frame to pick its art, or drag pieces between frames. This layout has {slotCount} frames{doc.images.length > slotCount ? `, so ${doc.images.length - slotCount} of your pieces are off the page` : ''}.</>}
          </p>
        </main>
      </div>

      {toast && (
        <div role="status" className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-zinc-900 px-4 py-2.5 text-[14px] font-medium text-white shadow-lg md:bottom-6">{toast}</div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 overflow-auto bg-white" role="dialog" aria-label="Preview">
          <button type="button" onClick={() => setPreview(false)} className="fixed right-4 top-4 z-10 flex items-center gap-1.5 rounded-full bg-zinc-900/85 px-4 py-2 text-[14px] font-semibold text-white shadow-lg backdrop-blur hover:bg-zinc-900">
            <X className="h-4 w-4" />Close preview
          </button>
          <PortfolioView design={doc} fill avatar={me.avatar_url} live />
        </div>
      )}

      {profileOpen && <ProfileDialog user={me} onClose={() => setProfileOpen(false)} onSaved={(p) => setMe((u) => ({ ...u, ...p }))} />}
    </div>
  );
}

