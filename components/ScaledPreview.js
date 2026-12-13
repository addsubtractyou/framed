'use client';
import { useEffect, useRef, useState } from 'react';

// I draw the page at full width, then shrink it to fit the thumbnail.
export default function ScaledPreview({ width = 1100, children }) {
  const box = useRef(null);
  const [scale, setScale] = useState(0.3);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={box} className="pointer-events-none relative h-full w-full min-w-0 select-none overflow-hidden" aria-hidden="true" inert>
      {/* Absolute, so the full-width page never stretches the box it sits in */}
      <div className="absolute left-0 top-0" style={{ width, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
    </div>
  );
}
