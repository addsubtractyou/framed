'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Editor from '@/components/editor/Editor';
import store from '@/lib/store';
import { useUser } from '@/lib/useUser';
import { Spinner } from '@/components/ui';

// This loads your design, then opens it in the editor.
export default function EditorPage() {
  const { id } = useParams();
  const { user, loading } = useUser({ required: true });
  const [design, setDesign] = useState(undefined);

  useEffect(() => {
    if (!user) return;
    store.getDesign(id).then(setDesign).catch(() => setDesign(null));
  }, [user, id]);

  if (loading || (user && design === undefined)) {
    return <div className="grid h-dvh place-items-center text-leaf-600"><Spinner className="h-8 w-8" /></div>;
  }
  if (!user) return null;
  if (!design) {
    return (
      <div className="grid h-dvh place-items-center p-6 text-center">
        <div>
          <p className="font-display text-2xl font-semibold">We couldn't find that design.</p>
          <Link href="/dashboard" className="mt-4 inline-block rounded-xl bg-leaf-600 px-4 py-2.5 font-semibold text-white">Back to my designs</Link>
        </div>
      </div>
    );
  }
  return <Editor initialDesign={design} user={user} />;
}
