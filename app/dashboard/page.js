'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, ExternalLink, Copy, Trash2, LogOut, Globe, Lock, CircleHelp, Settings } from 'lucide-react';
import Avatar from '@/components/Avatar';
import ProfileDialog from '@/components/ProfileDialog';
import Onboarding, { hasSeenTour } from '@/components/Onboarding';
import Logo from '@/components/Logo';
import PortfolioView from '@/components/PortfolioView';
import ScaledPreview from '@/components/ScaledPreview';
import store, { isDemo } from '@/lib/store';
import { useUser } from '@/lib/useUser';
import { newDesign, uid } from '@/lib/presets';
import { Spinner } from '@/components/ui';

// Your dashboard, where all your designs are.
export default function Dashboard() {
  const { user, loading, setUser } = useUser({ required: true });
  const [tour, setTour] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [designs, setDesigns] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [error, setError] = useState('');
  const router = useRouter();

  const load = () => store.listDesigns().then(setDesigns).catch((e) => { setError(e.message); setDesigns([]); });
  useEffect(() => { if (user) load(); }, [user?.id]);
  useEffect(() => { if (user && !hasSeenTour(user.id)) setTour(true); }, [user?.id]);

  // Making, copying, and deleting designs.
  const create = async () => {
    setBusy(true);
    try {
      const n = (designs?.length || 0) + 1;
      const d = await store.createDesign(newDesign({ title: n === 1 ? 'My portfolio' : `Portfolio ${n}`, name: user.display_name }));
      router.push(`/editor/${d.id}`);
    } catch (e) { setError(e.message); setBusy(false); }
  };

  const duplicate = async (d) => {
    const ids = new Map(d.images.map((im) => [im.id, uid()]));
    const copy = {
      ...d, id: uid(), title: `${d.title} copy`, published: false,
      images: d.images.map((im) => ({ ...im, id: ids.get(im.id) })),
      slots: d.slots.map((s) => (s ? ids.get(s) || null : null))
    };
    try { await store.createDesign(copy); load(); } catch (e) { setError(e.message); }
  };

  const remove = async (id) => {
    setConfirm(null);
    try { await store.deleteDesign(id); load(); } catch (e) { setError(e.message); }
  };

  const logout = async () => { await store.signOut(); router.replace('/'); };

  // I show a spinner until we know who you are.
  if (loading || !user) return <div className="grid h-dvh place-items-center text-leaf-600"><Spinner className="h-8 w-8" /></div>;

  return (
    <div className="min-h-dvh bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setTour(true)} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-zinc-600 hover:bg-zinc-100" title="Show the welcome tour"><CircleHelp className="h-4 w-4" /><span className="hidden sm:inline">Tour</span></button>
            <button type="button" onClick={() => setProfileOpen(true)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-zinc-100" aria-label="Profile settings" title="Profile settings">
              <Avatar user={user} size={32} className="ring-zinc-100" />
              <span className="hidden text-[14px] font-semibold text-zinc-700 sm:block">@{user.username}</span>
            </button>
            <button type="button" onClick={() => setProfileOpen(true)} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-zinc-600 hover:bg-zinc-100" title="Profile settings"><Settings className="h-4 w-4" /><span className="hidden sm:inline">Settings</span></button>
            <button type="button" onClick={logout} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-zinc-600 hover:bg-zinc-100"><LogOut className="h-4 w-4" />Log out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {isDemo && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[14px] text-amber-900">
            You're in demo mode, so designs are saved in this browser only. Add Supabase keys to save them online and share real links.
          </div>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setProfileOpen(true)} className="group relative rounded-full" aria-label={user.avatar_url ? 'Change your profile picture' : 'Add a profile picture'}>
              <Avatar user={user} size={64} className="ring-leaf-100" />
              <span className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full bg-leaf-600 text-white ring-2 ring-white transition group-hover:bg-leaf-700"><Pencil className="h-3 w-3" /></span>
            </button>
            <div>
              <h1 className="m-0 font-display text-3xl font-semibold">Hi {user.display_name || user.username}</h1>
              <p className="m-0 mt-1 text-zinc-600">Your portfolio designs. Make as many as you like. <Link href={`/u/${user.username}`} className="font-semibold text-leaf-700 hover:underline">View your profile</Link></p>
            </div>
          </div>
          <button type="button" onClick={create} disabled={busy} className="flex items-center gap-2 rounded-xl bg-leaf-600 px-4 py-2.5 font-semibold text-white shadow-sm hover:bg-leaf-700 disabled:opacity-70">
            {busy ? <Spinner className="h-4 w-4" /> : <Plus className="h-5 w-5" />}New design
          </button>
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}

        {designs === null ? (
          <div className="grid place-items-center py-20 text-leaf-600"><Spinner className="h-8 w-8" /></div>
        ) : designs.length === 0 ? (
          <div className="mt-8 rounded-3xl border-2 border-dashed border-leaf-200 bg-white px-6 py-16 text-center">
            <p className="m-0 font-display text-2xl font-semibold">Make your first portfolio</p>
            <p className="mx-auto mt-2 max-w-md text-zinc-600">Upload photos of your art or crafts, pick a look, and get a page you can share in a few minutes.</p>
            <button type="button" onClick={create} disabled={busy} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700"><Plus className="h-5 w-5" />Start designing</button>
          </div>
        ) : (
          <ul className="mt-8 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {designs.map((d) => (
              <li key={d.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md">
                <Link href={`/editor/${d.id}`} className="block aspect-[4/3] overflow-hidden border-b border-zinc-100" aria-label={`Edit ${d.title}`}>
                  <ScaledPreview width={1100}><PortfolioView design={d} avatar={user.avatar_url || ''} /></ScaledPreview>
                </Link>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="m-0 truncate font-semibold">{d.title}</p>
                    <span className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold ${d.published ? 'bg-leaf-50 text-leaf-700' : 'bg-zinc-100 text-zinc-500'}`}>
                      {d.published ? <><Globe className="h-3 w-3" />Public</> : <><Lock className="h-3 w-3" />Private</>}
                    </span>
                  </div>
                  <p className="m-0 mt-0.5 text-[13px] text-zinc-500">{d.images.length} pieces · edited {new Date(d.updated_at).toLocaleDateString()}</p>
                  {confirm === d.id ? (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 p-2 text-[13px]">
                      <span className="flex-1 font-medium text-red-800">Delete this design?</span>
                      <button type="button" onClick={() => remove(d.id)} className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white">Delete</button>
                      <button type="button" onClick={() => setConfirm(null)} className="rounded-lg px-2 py-1.5 font-semibold text-zinc-600">Cancel</button>
                    </div>
                  ) : (
                    <div className="mt-3 flex gap-1.5">
                      <Link href={`/editor/${d.id}`} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-leaf-600 px-3 py-2 text-[14px] font-semibold text-white hover:bg-leaf-700"><Pencil className="h-4 w-4" />Edit</Link>
                      {d.published && <a href={`/u/${user.username}/${d.slug}`} target="_blank" rel="noreferrer" className="grid w-10 place-items-center rounded-xl border border-zinc-200 text-zinc-600 hover:border-leaf-400" aria-label="Open public page" title="Open public page"><ExternalLink className="h-4 w-4" /></a>}
                      <button type="button" onClick={() => duplicate(d)} className="grid w-10 place-items-center rounded-xl border border-zinc-200 text-zinc-600 hover:border-leaf-400" aria-label="Duplicate" title="Duplicate"><Copy className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setConfirm(d.id)} className="grid w-10 place-items-center rounded-xl border border-zinc-200 text-zinc-600 hover:border-red-300 hover:text-red-600" aria-label="Delete" title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
      {profileOpen && <ProfileDialog user={user} onClose={() => setProfileOpen(false)} onSaved={(p) => setUser({ ...user, ...p })} />}
      {tour && <Onboarding user={user} canStart={designs?.length === 0} onClose={() => setTour(false)} onStart={create} />}
    </div>
  );
}
