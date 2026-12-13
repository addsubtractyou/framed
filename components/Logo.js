import Link from 'next/link';
import LogoMark from './LogoMark';

// The logo and name, which links back home.
export default function Logo({ href = '/', light = false, small = false }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-2 ${small ? 'text-[22px]' : 'text-[26px]'} leading-none ${light ? 'text-white' : 'text-zinc-900'}`} style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}>
      <LogoMark className={small ? 'h-7 w-7' : 'h-8 w-8'} />
      Framed
    </Link>
  );
}
