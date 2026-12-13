'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import store from './store';

// Loads the signed-in user. With { required: true } it sends guests to /login.
export function useUser({ required = false } = {}) {
  const [state, setState] = useState({ user: null, loading: true });
  const router = useRouter();
  useEffect(() => {
    let live = true;
    store.getUser().then((user) => {
      if (!live) return;
      setState({ user, loading: false });
      if (required && !user) router.replace('/login');
    }).catch(() => live && setState({ user: null, loading: false }));
    return () => { live = false; };
  }, [required, router]);
  return { ...state, setUser: (user) => setState({ user, loading: false }) };
}
