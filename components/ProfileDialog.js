'use client';
import { useEffect, useRef, useState } from 'react';
import { Camera, Trash2, X } from 'lucide-react';
import Avatar from './Avatar';
import { Field, inputCls, Spinner } from './ui';
import store from '@/lib/store';

// A popup where you edit your picture, name, and bio.
export default function ProfileDialog({ user, onClose, onSaved }) {
  const [draft, setDraft] = useState({ display_name: user.display_name || '', bio: user.bio || '' });
  const [current, setCurrent] = useState(user);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // This shows a spinner while saving, and an error if it fails.
  const run = async (kind, fn) => {
    setBusy(kind); setError('');
    try {
      const p = await fn();
      const next = { ...current, ...p };
      setCurrent(next);
      onSaved(next);
      return true;
    } catch (e) { setError(e.message || 'Something went wrong. Try again.'); return false; }
    finally { setBusy(''); }
  };

  const pick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Pick a JPG, PNG or WebP picture.'); return; }
    run('photo', () => store.uploadAvatar(file));
  };

  const save = async (e) => {
    e.preventDefault();
    const ok = await run('save', () => store.updateProfile({ display_name: draft.display_name.trim(), bio: draft.bio.trim() }));
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/40 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={save} role="dialog" aria-modal="true" aria-labelledby="profile-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="profile-title" className="m-0 font-display text-xl font-semibold">Profile settings</h2>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl text-zinc-500 hover:bg-zinc-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <div className="relative">
            <Avatar user={current} size={84} className="ring-leaf-100" />
            {busy === 'photo' && <span className="absolute inset-0 grid place-items-center rounded-full bg-white/70 text-leaf-600"><Spinner className="h-6 w-6" /></span>}
          </div>
          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={!!busy}
              className="flex items-center gap-2 rounded-xl bg-leaf-600 px-3.5 py-2 text-[14px] font-semibold text-white hover:bg-leaf-700 disabled:opacity-70">
              <Camera className="h-4 w-4" />{current.avatar_url ? 'Change picture' : 'Add a picture'}
            </button>
            {current.avatar_url && (
              <button type="button" onClick={() => run('remove', () => store.removeAvatar())} disabled={!!busy}
                className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-[14px] font-semibold text-zinc-600 hover:bg-zinc-100 disabled:opacity-70">
                <Trash2 className="h-4 w-4" />Remove
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick} />
          </div>
        </div>
        <p className="m-0 mt-2 text-[12px] text-zinc-500">Square works best. We crop it to a circle for you.</p>

        <div className="mt-5 space-y-4">
          <Field label="Display name">
            <input className={inputCls} value={draft.display_name} maxLength={60} onChange={(e) => setDraft({ ...draft, display_name: e.target.value })} placeholder={current.username} />
          </Field>
          <Field label="Short bio" hint={`${draft.bio.length}/160`}>
            <textarea className={`${inputCls} min-h-20 resize-none`} value={draft.bio} maxLength={160} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} placeholder="What do you make?" />
          </Field>
        </div>

        {error && <p role="alert" className="m-0 mt-4 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 font-semibold text-zinc-600 hover:bg-zinc-100">Cancel</button>
          <button type="submit" disabled={!!busy} className="flex items-center gap-2 rounded-xl bg-leaf-600 px-4 py-2.5 font-semibold text-white hover:bg-leaf-700 disabled:opacity-70">
            {busy === 'save' && <Spinner className="h-4 w-4" />}Save
          </button>
        </div>
      </form>
    </div>
  );
}
