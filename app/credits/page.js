import Link from 'next/link';
import Logo from '@/components/Logo';
import { SAMPLE_IMAGES } from '@/lib/samples';
import { SHOWCASE_CREDITS } from '@/lib/showcases';
import { EXTRA_STOCK } from '@/lib/stock';

export const metadata = { title: 'Credits · Framed' };

// I put every Unsplash photo in one array so they all get credit.
const ALL = [...SAMPLE_IMAGES, ...SHOWCASE_CREDITS, ...EXTRA_STOCK];

// The credits page for photos, backgrounds, icons, and fonts.
export default function Credits() {
  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-zinc-200"><div className="mx-auto flex h-16 max-w-3xl items-center px-4"><Logo /></div></header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="m-0 font-display text-3xl font-semibold">Credits</h1>
        <p className="mt-2 text-zinc-600">The sample artwork on this site comes from Unsplash and is used under the <a className="font-semibold text-leaf-700 underline" href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash License</a>. Thank you to these photographers. The three example artists (Noor Haddad, Theo Okafor and Ines Moreau) are made up, and their profile pictures are stock photos of models.</p>
        <ul className="mt-6 divide-y divide-zinc-100 rounded-2xl border border-zinc-200 p-0">
          {ALL.map((s) => (
            <li key={s.id} className="flex items-center gap-4 p-3">
              <img src={s.url.replace('w=1200', 'w=160')} alt={s.title} className="h-14 w-14 rounded-lg bg-zinc-100 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="m-0 font-semibold">{s.title}</p>
                <p className="m-0 text-[14px] text-zinc-500">Photo by {s.credit.name}</p>
              </div>
              <a href={s.credit.page} target="_blank" rel="noreferrer" className="shrink-0 text-[14px] font-semibold text-leaf-700 hover:underline">View on Unsplash</a>
            </li>
          ))}
        </ul>
        <h2 className="mt-10 font-display text-2xl font-semibold">Moving backgrounds</h2>
        <p className="mt-2 text-zinc-600">The shader backgrounds are built on components from <a className="font-semibold text-leaf-700 underline" href="https://reactbits.dev" target="_blank" rel="noreferrer">React Bits</a> by David Haz (Aurora, Grainient, Silk, Iridescence, Threads, Liquid Chrome, Balatro, Galaxy, Waves and Dot Grid), used under the MIT + Commons Clause licence. The licence text is in components/shaders/LICENSE-react-bits.md.</p>
        <h2 className="mt-10 font-display text-2xl font-semibold">App icons</h2>
        <p className="mt-2 text-zinc-600">The icons on social links, like Instagram and TikTok, come from <a className="font-semibold text-leaf-700 underline" href="https://simpleicons.org" target="_blank" rel="noreferrer">Simple Icons</a> (CC0). Each logo belongs to its own company. Other icons are from Lucide (ISC licence).</p>
        <h2 className="mt-10 font-display text-2xl font-semibold">Logo and fonts</h2>
        <p className="mt-2 text-zinc-600">The Framed logo was drawn for this project. Fonts are open-source Google Fonts, bundled with Fontsource.</p>
        <p className="mt-6"><Link href="/" className="font-semibold text-leaf-700 hover:underline">Back home</Link></p>
      </main>
    </div>
  );
}
