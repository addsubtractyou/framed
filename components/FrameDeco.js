// This draws the frames like tape, pins, film, and stamps around a picture.
// The sizes scale with the frame, so they look right big or small.
import { tilt } from '@/lib/frames';

// The tape, washi, and pin pieces that the frames use.
const TAPE = 'color-mix(in srgb, var(--accent, #147f53) 22%, rgba(255, 250, 232, 0.86))';
const TAPE_EDGE = 'polygon(0 0, 100% 0, 97% 25%, 100% 50%, 97% 75%, 100% 100%, 0 100%, 3% 75%, 0 50%, 3% 25%)';
const WASHI = 'repeating-linear-gradient(-45deg, color-mix(in srgb, var(--accent, #147f53) 60%, #fff) 0 0.9cqw, color-mix(in srgb, var(--accent, #147f53) 22%, #fff) 0.9cqw 1.8cqw)';

function Tape({ style, washi = false }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute z-[2]"
      style={{ width: '32%', aspectRatio: '4 / 1', background: washi ? WASHI : TAPE, opacity: washi ? 0.92 : 1, clipPath: TAPE_EDGE, boxShadow: '0 1px 2px rgba(0,0,0,.12)', ...style }} />
  );
}

function Pin() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute left-1/2 z-[2] -translate-x-1/2 rounded-full"
      style={{ top: '-2.2cqw', width: '7cqw', aspectRatio: '1', background: 'radial-gradient(circle at 34% 30%, #fff 0 9%, var(--accent, #147f53) 32%, color-mix(in srgb, var(--accent, #147f53) 55%, #000) 100%)', boxShadow: '0.6cqw 1.2cqw 1.2cqw rgba(0,0,0,.28)' }} />
  );
}

const STAMP_MASK = 'radial-gradient(1.4cqw, #0000 97%, #000) round -2.1cqw -2.1cqw / 4.2cqw 4.2cqw, linear-gradient(#000 0 0) no-repeat 50% / calc(100% - 4.2cqw) calc(100% - 4.2cqw)';

// The outer box lets the decorations measure themselves against the frame width.
export default function FrameDeco(props) {
  return <div style={{ containerType: 'inline-size' }}><Inner {...props} /></div>;
}

// Each frame style has its own block here.
function Inner({ kind, seed = 0, emoji = '✨', caption = null, children }) {
  const box = {};
  const turn = (amount) => ({ transform: `rotate(${tilt(seed, amount)}deg)` });

  if (kind === 'taped' || kind === 'washi') {
    return (
      <div className="relative bg-white shadow-md shadow-black/15" style={{ ...box, padding: '3.5%', ...turn(0.6) }}>
        {kind === 'taped' ? (
          <>
            <Tape style={{ top: '2%', left: '-9%', transform: 'rotate(-38deg)' }} />
            <Tape style={{ top: '2%', right: '-9%', transform: 'rotate(38deg)' }} />
          </>
        ) : (
          <Tape washi style={{ top: '-3.5%', left: '50%', width: '42%', transform: 'translateX(-50%) rotate(-3deg)' }} />
        )}
        {children}
      </div>
    );
  }
  if (kind === 'scrapbook') {
    return (
      <div className="relative shadow-lg shadow-black/20" style={{ ...box, background: '#fffdf6', padding: '4% 4% 0', ...turn(1) }}>
        <Tape style={{ top: '-3%', left: '50%', transform: 'translateX(-50%) rotate(2deg)', width: '36%' }} />
        {children}
        <div style={{ minHeight: '12cqw' }} className="flex items-center px-[2%] py-[3%]">{caption}</div>
      </div>
    );
  }
  if (kind === 'pinned') {
    return (
      <div className="relative bg-white shadow-lg shadow-black/20" style={{ ...box, padding: '3.5%', ...turn(0.8) }}>
        <Pin />
        {children}
      </div>
    );
  }
  if (kind === 'emoji') {
    const e = emoji || '✨';
    return (
      <div className="relative" style={box}>
        {children}
        <span aria-hidden="true" className="pointer-events-none absolute z-[2] select-none" style={{ top: '-5cqw', left: '-4cqw', fontSize: '13cqw', lineHeight: 1, transform: 'rotate(-14deg)', filter: 'drop-shadow(0 0.6cqw 0.8cqw rgba(0,0,0,.25))' }}>{e}</span>
        <span aria-hidden="true" className="pointer-events-none absolute z-[2] select-none" style={{ bottom: '-4cqw', right: '-4cqw', fontSize: '11cqw', lineHeight: 1, transform: 'rotate(12deg)', filter: 'drop-shadow(0 0.6cqw 0.8cqw rgba(0,0,0,.25))' }}>{e}</span>
      </div>
    );
  }
  if (kind === 'film') {
    const holes = { position: 'absolute', left: 0, right: 0, height: '3.6cqw', background: 'linear-gradient(90deg, transparent 0 28%, #efe9dd 28% 72%, transparent 72%) 0 0 / 6cqw 100% repeat-x', opacity: 0.9 };
    return (
      <div className="relative shadow-xl shadow-black/30" style={{ ...box, background: '#121212', padding: '9cqw 3cqw', borderRadius: '0.6cqw' }}>
        <span aria-hidden="true" style={{ ...holes, top: '2.6cqw' }} />
        <span aria-hidden="true" style={{ ...holes, bottom: '2.6cqw' }} />
        {children}
      </div>
    );
  }
  if (kind === 'stamp') {
    return (
      <div style={{ ...box, filter: 'drop-shadow(0 1.2cqw 1.6cqw rgba(0,0,0,.18))' }}>
        <div className="bg-white" style={{ padding: '4.6cqw', WebkitMask: STAMP_MASK, mask: STAMP_MASK }}>{children}</div>
      </div>
    );
  }
  if (kind === 'gallery') {
    return (
      <div className="shadow-xl shadow-black/25" style={{ ...box, background: '#1c1917', padding: '3%' }}>
        <div style={{ background: '#fafaf9', padding: '7%', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.06), inset 0 0.6cqw 1.6cqw rgba(0,0,0,.14)' }}>{children}</div>
      </div>
    );
  }
  if (kind === 'gold') {
    return (
      <div style={{ ...box, padding: '4.5%', background: 'linear-gradient(135deg,#7a5a17,#f3d98b 22%,#a87d26 45%,#f7e3a1 70%,#7a5a17)', boxShadow: 'inset 0 0 0 0.4cqw rgba(0,0,0,.25), 0 2cqw 4cqw rgba(0,0,0,.25)' }}>
        <div style={{ border: '0.8cqw solid #5c4310', boxShadow: '0 0 0 0.4cqw #e9cf7d' }}>{children}</div>
      </div>
    );
  }
  if (kind === 'sketch') {
    const wobbly = '255px 15px 225px 15px / 15px 225px 15px 255px';
    return (
      <div className="relative" style={{ ...box, padding: '3%' }}>
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ border: '0.7cqw solid currentColor', borderRadius: wobbly }} />
        <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: '-1.2%', border: '0.4cqw solid currentColor', borderRadius: wobbly, opacity: 0.45, transform: 'rotate(0.8deg)' }} />
        <div style={{ borderRadius: '1.2cqw', overflow: 'hidden' }}>{children}</div>
      </div>
    );
  }
  return children;
}
