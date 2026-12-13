// Tiny drawings of each layout, so you can see it before you pick.
const B = ({ className = '' }) => <span className={`block rounded-[3px] bg-leaf-200 ${className}`} />;
const L = ({ className = '' }) => <span className={`block h-1 rounded bg-zinc-300 ${className}`} />;

export default function TemplateThumb({ id }) {
  if (id === 'freeform') return (
    <div className="relative h-[60px] p-2.5">
      <L className="w-1/2 bg-zinc-400" />
      <B className="absolute left-3 top-6 h-6 w-8 -rotate-6" />
      <B className="absolute left-12 top-5 h-7 w-7 rotate-3" />
      <span className="absolute right-3 top-3 text-[11px]">✨</span>
      <span className="absolute bottom-2 right-4 block h-1.5 w-6 -rotate-6 rounded-sm bg-pink-300/80" />
    </div>
  );
  if (id === 'gallery') return (
    <div className="space-y-1.5 p-2.5">
      <L className="mx-auto w-1/2 bg-zinc-400" /><L className="mx-auto w-1/3" />
      <div className="grid grid-cols-3 gap-1 pt-1">
        <B className="h-7" /><B className="h-5" /><B className="h-8" /><B className="h-6" /><B className="h-7" /><B className="h-4" />
      </div>
    </div>
  );
  if (id === 'spotlight') return (
    <div className="space-y-1.5 p-2.5">
      <L className="w-2/3 bg-zinc-400" />
      <B className="h-9" />
      <div className="grid grid-cols-2 items-center gap-1.5"><B className="h-6" /><div className="space-y-1"><L /><L className="w-2/3" /></div></div>
    </div>
  );
  if (id === 'minimal') return (
    <div className="grid grid-cols-[1fr_2fr] gap-1.5 p-2.5">
      <div className="space-y-1 pt-1"><L className="bg-zinc-400" /><L /><L className="w-2/3" /></div>
      <div className="space-y-1"><B className="h-6" /><B className="h-6" /><B className="h-4" /></div>
    </div>
  );
  return (
    <div className="space-y-1.5 p-2.5">
      <div className="grid grid-cols-2 items-center gap-1.5"><B className="h-9" /><div className="space-y-1"><L className="bg-zinc-400" /><L /><L className="w-1/2" /></div></div>
      <div className="grid grid-cols-3 gap-1"><B className="h-4" /><B className="h-4" /><B className="h-4" /></div>
    </div>
  );
}
