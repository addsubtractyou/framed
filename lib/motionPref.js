'use client';
// Journal, the moving previews switch.
// Moving shaders look amazing but they could lag slower computers,
// so I made one switch to turn them off in the editor.
// It only changes the previews. Your published page still moves.
import { useEffect, useState } from 'react';

const KEY = 'framed:moving-previews';
const EVENT = 'framed-moving-previews';

// Previews start on. If the browser blocks storage, I just leave them on.
export function readMovingPreviews() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}

// The hook keeps every part of the editor in sync, and other tabs too.
export function useMovingPreviews() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const read = () => setOn(readMovingPreviews());
    read();
    window.addEventListener(EVENT, read);
    window.addEventListener('storage', read);
    return () => { window.removeEventListener(EVENT, read); window.removeEventListener('storage', read); };
  }, []);
  const set = (v) => {
    try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch {}
    setOn(!!v);
    window.dispatchEvent(new Event(EVENT));
  };
  return [on, set];
}
