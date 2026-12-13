'use client';
import { Globe, Mail } from 'lucide-react';
import { detectPlatform } from '@/lib/social';

// Shows the app's logo for a link, or a globe or envelope if I don't know it.
export default function SocialIcon({ url, platform, className = 'h-4 w-4', color }) {
  const p = platform || detectPlatform(url);
  if (p.id === 'email') return <Mail className={className} aria-hidden="true" style={color ? { color } : undefined} />;
  if (!p.path) return <Globe className={className} aria-hidden="true" style={color ? { color } : undefined} />;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill={color || 'currentColor'}>
      <path d={p.path} />
    </svg>
  );
}
