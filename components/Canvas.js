'use client';
// This draws the free canvas. In the editor you can drag, resize, rotate, and type.
// On a published page you can only look.
import { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { cleanElement, safeColor, safeImage } from '@/lib/canvas';
import { DECO_FRAMES, seedOf } from '@/lib/frames';
import FrameDeco from './FrameDeco';
import { fontStack, isFont } from '@/lib/fonts';

// These are the photo filters you can pick from.
const FILTERS = {
  bw: 'grayscale(1)',
  warm: 'sepia(.35) saturate(1.2)',
  cool: 'hue-rotate(-12deg) saturate(.9) brightness(1.05)',
  vivid: 'saturate(1.5) contrast(1.08)',
  soft: 'contrast(.9) brightness(1.08) saturate(.85)'
};
export const imageFilter = (id) => FILTERS[id] || 'none';

// I put the typing cursor where you clicked, or select all the text if I can't tell.
function placeCaret(node, at) {
  const sel = window.getSelection();
  let range = null;
  if (at && document.caretRangeFromPoint) range = document.caretRangeFromPoint(at.x, at.y);
  else if (at && document.caretPositionFromPoint) {
    const pos = document.caretPositionFromPoint(at.x, at.y);
    if (pos) { range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); range.collapse(true); }
  }
  if (!range || !node.contains(range.startContainer)) { range = document.createRange(); range.selectNodeContents(node); }
  sel.removeAllRanges();
  sel.addRange(range);
}

// This draws one item, which can be text, a picture, a sticker, or a shape.
function Body({ el, editing, onDone, dark, clickAt }) {
  const ref = useRef(null);
  if (el.type === 'text') {
    const font = el.font && isFont(el.font) ? fontStack(el.font) : el.role === 'heading' ? 'var(--hf)' : 'inherit';
    const bg = safeColor(el.bg);
    const style = {
      fontFamily: font,
      fontSize: `${el.size}cqw`,
      lineHeight: 1.15,
      fontWeight: el.bold ? 700 : 400,
      fontStyle: el.italic ? 'italic' : 'normal',
      textAlign: ['left', 'center', 'right'].includes(el.align) ? el.align : 'left',
      color: safeColor(el.color) || (el.role === 'heading' ? 'var(--hc, inherit)' : 'inherit'),
      whiteSpace: 'pre-wrap',
      overflowWrap: 'anywhere'
    };
    const inner = bg ? { background: bg, padding: '0.1em 0.3em', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', borderRadius: '0.2em' } : null;
    if (editing) {
      return (
        <div ref={(n) => { ref.current = n; if (n && document.activeElement !== n) { n.focus(); placeCaret(n, clickAt); } }}
          contentEditable suppressContentEditableWarning role="textbox" aria-label="Edit text" aria-multiline="true"
          className="cursor-text outline-none" style={style}
          onBlur={(e) => onDone((e.currentTarget.innerText ?? e.currentTarget.textContent ?? '').replace(/\n$/, ''))}
          onKeyDown={(e) => { if (e.key === 'Escape') e.currentTarget.blur(); e.stopPropagation(); }}
          onPointerDown={(e) => e.stopPropagation()}>
          {el.text}
        </div>
      );
    }
    return <div style={style}>{inner ? <span style={inner}>{el.text}</span> : el.text || ' '}</div>;
  }
  if (el.type === 'image') {
    const url = safeImage(el.url);
    const radius = el.frame === 'polaroid' ? 0 : `${(+el.radius || 0) * 0.1}cqw`;
    const img = url
      ? <img src={url} alt={el.alt || 'Artwork'} draggable={false} className="block h-auto w-full select-none" style={{ borderRadius: radius, filter: imageFilter(el.filter) }} />
      : <div className="aspect-square w-full rounded bg-black/10" />;
    if (DECO_FRAMES.has(el.frame)) return <FrameDeco kind={el.frame} seed={seedOf(el.id)} emoji={el.frameEmoji}>{img}</FrameDeco>;
    if (el.frame === 'polaroid') return <div className="bg-white shadow-lg shadow-black/20" style={{ padding: '3% 3% 12%' }}>{img}</div>;
    if (el.frame === 'border') return <div style={{ border: `0.5cqw solid ${safeColor(el.borderColor) || (dark ? '#ffffff' : '#111111')}`, borderRadius: radius, overflow: 'hidden' }} className={el.shadow ? 'shadow-xl shadow-black/25' : ''}>{img}</div>;
    return <div className={el.shadow ? 'shadow-xl shadow-black/25' : ''} style={{ borderRadius: radius }}>{img}</div>;
  }
  if (el.type === 'sticker') {
    return <div className="select-none whitespace-nowrap" style={{ fontSize: `${el.size}cqw`, lineHeight: 1 }}>{el.emoji}</div>;
  }
  if (el.type === 'shape') {
    const color = safeColor(el.color, '#bbf7d0');
    const ratio = Math.max(0.01, Math.min(3, +el.ratio || 1));
    const radius = el.shape === 'circle' ? '50%' : el.shape === 'rect' ? `${(+el.radius || 0) * 0.1}cqw` : el.shape === 'line' ? '999px' : '2px';
    return <div style={{ paddingBottom: `${ratio * 100}%`, background: color, borderRadius: radius }} />;
  }
  return null;
}

// The canvas itself, it handles all the mouse and touch moves.
export default function Canvas({ elements = [], ratio = 1.6, editable = false, selectedId = null, onSelect, onChange, onDropOnto, dark = false }) {
  const board = useRef(null);
  const drag = useRef(null);
  const [editing, setEditing] = useState(null);
  const clickAt = useRef(null);
  const list = elements.map(cleanElement).filter(Boolean);

  // I remember where the drag started.
  const startDrag = (e, el, mode) => {
    if (!editable || e.button > 0) return;
    e.stopPropagation();
    onSelect?.(el.id);
    if (editing === el.id) return;
    const rect = board.current.getBoundingClientRect();
    const box = e.currentTarget.closest('[data-el]')?.getBoundingClientRect();
    drag.current = { id: el.id, mode, px: e.clientX, py: e.clientY, rect, el, moved: false,
      cx: box ? box.left + box.width / 2 : e.clientX, cy: box ? box.top + box.height / 2 : e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  // Moving, resizing, and rotating all happen here. Rotating snaps straight when it is close.
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dxPx = e.clientX - d.px, dyPx = e.clientY - d.py;
    if (!d.moved && Math.abs(dxPx) + Math.abs(dyPx) < 3) return;
    d.moved = true;
    const dx = (dxPx / d.rect.width) * 100;
    const dy = (dyPx / d.rect.height) * 100;
    const el = d.el;
    if (d.mode === 'move') {
      onChange?.(el.id, { x: +(el.x + dx).toFixed(2), y: +(el.y + dy).toFixed(2) });
    } else if (d.mode === 'resize') {
      const scale = Math.max(0.15, (el.w + dx) / el.w);
      if (el.type === 'text') onChange?.(el.id, { w: +(el.w * scale).toFixed(2), size: +Math.min(30, Math.max(0.8, el.size * scale)).toFixed(2) });
      else if (el.type === 'sticker') onChange?.(el.id, { size: +Math.min(30, Math.max(1, el.size * scale)).toFixed(2) });
      else onChange?.(el.id, { w: +Math.min(150, Math.max(2, el.w + dx)).toFixed(2) });
    } else if (d.mode === 'rotate') {
      let deg = (Math.atan2(e.clientY - d.cy, e.clientX - d.cx) * 180) / Math.PI + 90;
      if (deg > 180) deg -= 360;
      if (Math.abs(deg) < 4) deg = 0;
      onChange?.(el.id, { rot: Math.round(deg) });
    }
  };

  // A click on text without dragging starts typing right away.
  const endDrag = (e) => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved && d.mode === 'move' && d.el.type === 'text' && e?.type === 'pointerup') {
      clickAt.current = { x: e.clientX, y: e.clientY };
      setEditing(d.id);
    }
  };

  // This lets you drag your art straight onto the canvas.
  const onDrop = (e) => {
    if (!editable || !onDropOnto) return;
    e.preventDefault();
    e.stopPropagation();
    const r = board.current.getBoundingClientRect();
    onDropOnto(e, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };

  return (
    <div ref={board} data-canvas
      className={`@container relative w-full ${editable ? 'rounded-xl outline-2 outline-dashed outline-offset-4' : ''} ${editable ? (dark ? 'outline-white/25' : 'outline-black/15') : ''}`}
      style={{ aspectRatio: String(ratio), overflow: editable ? 'visible' : 'hidden' }}
      onPointerMove={onMove} onPointerUp={endDrag} onPointerCancel={endDrag}
      onClick={editable ? (e) => { e.stopPropagation(); setEditing(null); onSelect?.(null); } : undefined}
      onDragOver={editable ? (e) => e.preventDefault() : undefined} onDrop={onDrop}>
      {editable && !list.length && (
        <div className={`pointer-events-none absolute inset-0 grid place-items-center text-center text-sm font-medium ${dark ? 'text-white/60' : 'text-zinc-400'}`}>
          <span>Your free canvas<br />Add text, pictures or stickers from the Add tab, or drag art here</span>
        </div>
      )}
      {list.map((el, i) => {
        const on = editable && selectedId === el.id;
        const isEditing = editing === el.id;
        return (
          <div key={el.id} data-el={el.id}
            className={`absolute ${editable ? (isEditing ? '' : 'cursor-move') : ''} ${on ? 'outline-2 outline-offset-2 outline-emerald-500' : editable ? 'hover:outline-1 hover:outline-offset-2 hover:outline-emerald-400/70' : ''}`}
            style={{
              left: `${el.x}%`, top: `${el.y}%`,
              width: el.type === 'sticker' ? 'auto' : `${el.w}%`,
              transform: el.rot ? `rotate(${el.rot}deg)` : undefined,
              opacity: el.opacity, zIndex: i + 1, outlineStyle: on ? 'solid' : undefined, touchAction: editable && !isEditing ? 'none' : undefined
            }}
            onPointerDown={(e) => startDrag(e, el, 'move')}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={editable && el.type === 'text' ? (e) => { e.stopPropagation(); clickAt.current = null; setEditing(el.id); } : undefined}>
            <Body el={el} dark={dark} editing={isEditing} clickAt={isEditing ? clickAt.current : null} onDone={(text) => { setEditing(null); clickAt.current = null; if (text !== el.text) onChange?.(el.id, { text }); }} />
            {on && !isEditing && (
              <>
                <span role="presentation" title="Drag to resize" onPointerDown={(e) => startDrag(e, el, 'resize')}
                  style={{ touchAction: 'none' }} className="absolute -bottom-2.5 -right-2.5 h-4 w-4 cursor-nwse-resize rounded-sm border-2 border-white bg-emerald-500 shadow" />
                <span role="presentation" title="Drag to rotate" onPointerDown={(e) => startDrag(e, el, 'rotate')}
                  style={{ touchAction: 'none' }} className="absolute -top-8 left-1/2 grid h-6 w-6 -translate-x-1/2 cursor-grab place-items-center rounded-full border-2 border-white bg-emerald-500 text-white shadow">
                  <RotateCw className="h-3 w-3" />
                </span>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
