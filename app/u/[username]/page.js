'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Logo from '@/components/Logo';
import Avatar from '@/components/Avatar';
import PortfolioView from '@/components/PortfolioView';
import ScaledPreview from '@/components/ScaledPreview';
import store from '@/lib/store';
import { Spinner } from '@/components/ui';

// A public profile that shows all of someone's public portfolios.
export default function Profile() {
  const { username } = useParams();
  const name = decodeURIComponent(username).toLowerCase();
  const [data, setData] = useState(undefined);
  useEffect(() => { store.listPublicDesigns(name).then(setData).catch(() => setData(null)); }, [name]);

  if (data === undefined) return <div className="grid h-dvh place-items-center text-leaf-600"><Spinner className="h-8 w-8" /></div>;
  if (!data) {
    return (
      <div className="grid min-h-dvh place-items-center bg-leaf-50 p-6 text-center">
        <div><p className="m-0 font-display text-3xl font-semibold">No one here yet</p><Link href="/" className="mt-5 inline-block rounded-xl bg-leaf-600 px-5 py-3 font-semibold text-white">Make your own</Link></div>
      </div>
    );
  }
  const { profile, designs } = data;
  return (
    <div className="min-h-dvh bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white"><div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6"><Logo /></div></header>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          <Avatar user={profile} size={96} className="shadow-md ring-4" />
          <div>
            <h1 className="m-0 font-display text-3xl font-semibold">{profile.display_name || profile.username}</h1>
            <p className="m-0 mt-1 text-zinc-500">@{profile.username}</p>
            {profile.bio && <p className="m-0 mt-2 max-w-xl text-zinc-700">{profile.bio}</p>}
          </div>
        </div>
        {designs.length === 0 ? (
          <p className="mt-8 text-zinc-600">No public portfolios yet.</p>
        ) : (
          <ul className="mt-8 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {designs.map((d) => (
              <li key={d.id}>
                <Link href={`/u/${profile.username}/${d.slug}`} className="block overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="aspect-[4/3] border-b border-zinc-100"><ScaledPreview><PortfolioView design={d} avatar={profile.avatar_url || ''} /></ScaledPreview></div>
                  <p className="m-0 p-4 font-semibold">{d.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
