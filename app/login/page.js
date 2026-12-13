'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Logo from '@/components/Logo';
import store, { isDemo } from '@/lib/store';
import { Field, Spinner, inputCls } from '@/components/ui';

// Sign up and log in are on the same page.
export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState('signup');
  const [form, setForm] = useState({ username: '', displayName: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => { store.getUser().then((u) => u && router.replace('/dashboard')).catch(() => {}); }, [router]);

  // In demo mode you only need a username.
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      const fn = mode === 'signup' ? store.signUp : store.signIn;
      const res = await fn({ ...form, username: form.username.trim().toLowerCase() });
      if (res?.needsConfirm) { setNotice('Check your email to confirm your account, then log in.'); setMode('login'); }
      else router.replace('/dashboard');
    } catch (err) { setError(err.message || 'Something went wrong.'); }
    setBusy(false);
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <Logo />
        <div className="mx-auto my-auto w-full max-w-sm py-10">
          <h1 className="m-0 font-display text-3xl font-semibold">{mode === 'signup' ? 'Make your portfolio' : 'Welcome back'}</h1>
          <p className="m-0 mt-2 text-zinc-600">{isDemo ? 'Demo mode: pick a username to try it out. Everything stays in this browser.' : mode === 'signup' ? 'Free, and ready to share in minutes.' : 'Log in to keep editing your designs.'}</p>

          {!isDemo && (
            <div className="mt-6 grid grid-cols-2 rounded-xl bg-zinc-100 p-1" role="tablist">
              {[['signup', 'Sign up'], ['login', 'Log in']].map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => { setMode(id); setError(''); }}
                  className={`rounded-lg py-2 text-[14px] font-semibold ${mode === id ? 'bg-white text-leaf-700 shadow-sm' : 'text-zinc-500'}`}>{label}</button>
              ))}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {(isDemo || mode === 'signup') && (
              <Field label="Username" hint="your link: /u/username">
                <input className={inputCls} required value={form.username} onChange={set('username')} pattern="[A-Za-z0-9_]{3,24}" title="3 to 24 letters, numbers or _" autoComplete="username" placeholder="maya_makes" />
              </Field>
            )}
            {(isDemo || mode === 'signup') && (
              <Field label="Display name"><input className={inputCls} value={form.displayName} onChange={set('displayName')} placeholder="Maya" maxLength={50} /></Field>
            )}
            {!isDemo && (
              <>
                <Field label="Email"><input className={inputCls} required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                <Field label="Password" hint={mode === 'signup' ? '8+ characters' : ''}><input className={inputCls} required type="password" minLength={mode === 'signup' ? 8 : undefined} value={form.password} onChange={set('password')} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></Field>
              </>
            )}
            {error && <p className="m-0 rounded-xl bg-red-50 px-3 py-2 text-[14px] text-red-700">{error}</p>}
            {notice && <p className="m-0 rounded-xl bg-leaf-50 px-3 py-2 text-[14px] text-leaf-800">{notice}</p>}
            <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-leaf-600 py-3 font-semibold text-white shadow-sm hover:bg-leaf-700 disabled:opacity-70">
              {busy && <Spinner className="h-4 w-4" />}{isDemo ? 'Start designing' : mode === 'signup' ? 'Create account' : 'Log in'}
            </button>
          </form>
          <p className="mt-6 text-[13px] text-zinc-500">Just looking? <Link href="/example" className="font-semibold text-leaf-700 hover:underline">See an example portfolio</Link></p>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-leaf-600 to-emerald-400 lg:block">
        <img src="https://images.unsplash.com/photo-1758522275317-bc285fab87f4?auto=format&fit=crop&w=1400&q=80" alt="" className="absolute inset-0 h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <div className="absolute inset-0 bg-gradient-to-t from-leaf-950/70 via-transparent" />
        <p className="absolute bottom-10 left-10 right-10 m-0 font-display text-3xl font-semibold leading-tight text-white">Your art deserves more than a camera roll.</p>
      </div>
    </div>
  );
}
