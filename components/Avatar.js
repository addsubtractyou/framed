'use client';
import { useState } from 'react';

// A round profile picture. If there is no picture, I show the person's initials.
export function initials(name = '') {
  const parts = name.replace(/[_-]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2)).toUpperCase();
}

// If the picture link is broken, it switches to the initials too.
export default function Avatar({ user, size = 40, className = '' }) {
  const [broken, setBroken] = useState(false);
  const name = user?.display_name || user?.username || '';
  const url = user?.avatar_url;
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };
  if (url && !broken) {
    return <img src={url} alt={name ? `${name}'s profile picture` : 'Profile picture'} onError={() => setBroken(true)} style={style}
      className={`shrink-0 rounded-full object-cover ring-2 ring-white ${className}`} />;
  }
  return (
    <span aria-hidden="true" style={style}
      className={`grid shrink-0 place-items-center rounded-full bg-leaf-100 font-display font-semibold text-leaf-800 ring-2 ring-white ${className}`}>
      {initials(name)}
    </span>
  );
}
