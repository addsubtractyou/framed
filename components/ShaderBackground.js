'use client';
// This puts a moving background behind your page.
import dynamic from 'next/dynamic';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { shaderDef, shaderSettings, shaderStill } from '@/lib/shaders';

// Each shader only loads when you use it, so the page stays fast.
const load = {
  Aurora: () => import('./shaders/Aurora'),
  Grainient: () => import('./shaders/Grainient'),
  Silk: () => import('./shaders/Silk'),
  Iridescence: () => import('./shaders/Iridescence'),
  Threads: () => import('./shaders/Threads'),
  LiquidChrome: () => import('./shaders/LiquidChrome'),
  Balatro: () => import('./shaders/Balatro'),
  Galaxy: () => import('./shaders/Galaxy'),
  Waves: () => import('./shaders/Waves'),
  DotGrid: () => import('./shaders/DotGrid')
};
const COMPONENTS = Object.fromEntries(Object.entries(load).map(([k, fn]) => [k, dynamic(fn, { ssr: false })]));

// I check if your browser can run shaders at all.
function useWebGL2() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    try { setOk(!!document.createElement('canvas').getContext('webgl2')); } catch { setOk(false); }
  }, []);
  return ok;
}

// Browsers limit how many of these can run, so I free each one when it goes away.
function useFreeContexts(ref) {
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      el?.querySelectorAll('canvas').forEach((c) => {
        try { (c.getContext('webgl2') || c.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
      });
    };
  }, [ref]);
}

// It can fill a whole page, or a small preview box.
export default function ShaderBackground({ shader, live = true, contained = false }) {
  const s = shaderSettings(shader);
  const def = shaderDef(s.id);
  const gl = useWebGL2();
  const ref = useRef(null);
  useFreeContexts(ref);
  const Comp = COMPONENTS[def.comp];
  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, contained ? 1 : 1.25) : 1;
  const extra = def.comp === 'LiquidChrome' || def.comp === 'Balatro' ? { maxDevicePixelRatio: dpr } : def.comp === 'Iridescence' || def.comp === 'Threads' ? {} : { dpr };
  const show = live && gl && Comp;
  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 z-0 ${contained ? 'overflow-hidden' : ''}`} style={contained ? { borderRadius: 'inherit' } : undefined}>
      <div className={contained ? 'absolute inset-0' : 'sticky top-0 h-[100svh] w-full overflow-hidden'} style={{ background: shaderStill(s) }}>
        {show && <Comp key={s.id + (contained ? '-mini' : '')} {...def.props(s, contained ? false : s.interactive)} {...extra} style={{ position: 'absolute', inset: 0 }} />}
      </div>
    </div>
  );
}
