import type { LucideIcon } from 'lucide-react';

export function PageHero({ icon: Icon, title, hint }: { icon: LucideIcon; title: string; hint?: string }) {
  return (
    <section className="page-hero mb-5 flex items-center gap-4">
      <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-gold-200 ring-1 ring-gold-300/40"><Icon size={28} /></span>
      <div className="relative z-10 min-w-0">
        <h2 className="text-xl font-extrabold">{title}</h2>
        {hint && <p className="mt-0.5 text-xs leading-relaxed text-primary-100">{hint}</p>}
      </div>
    </section>
  );
}
