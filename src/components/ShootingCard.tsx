import { useEffect, useState } from 'react';
import { Sunrise, Sunset, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

/** بطاقة صغيرة جانبية تدخل بنجمة عابرة، وتبقى ٥ ثوانٍ ثم تختفي. لا تغطي الشاشة. */
export function ShootingCard() {
  const { setTab, setAdhkarFilter } = useApp();
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle');
  const h = new Date().getHours();
  const kind = h >= 3 && h < 11 ? 'morning' : h >= 15 && h < 21 ? 'evening' : null;
  const key = `nour-card-${new Date().toDateString()}-${kind}`;

  useEffect(() => {
    if (!kind || sessionStorage.getItem(key)) return;
    const a = window.setTimeout(() => { setPhase('in'); sessionStorage.setItem(key, '1'); }, 900);
    const b = window.setTimeout(() => setPhase('out'), 900 + 5200);
    const c = window.setTimeout(() => setPhase('idle'), 900 + 5700);
    return () => { window.clearTimeout(a); window.clearTimeout(b); window.clearTimeout(c); };
  }, [kind, key]);

  if (!kind || phase === 'idle') return null;
  const Icon = kind === 'morning' ? Sunrise : Sunset;
  return (
    <div className="pointer-events-none fixed end-3 top-16 z-50 w-56" aria-live="polite">
      <span className="star-streak" style={{ top: '-8px', left: '-90px', ['--dx' as string]: '170px', ['--dy' as string]: '40px' }} aria-hidden />
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-gold-300/40 bg-primary-900/95 p-3 text-white shadow-xl backdrop-blur"
        style={{ animation: phase === 'in' ? 'cardIn .5s .55s cubic-bezier(.2,.9,.3,1.1) both' : 'cardOut .5s ease forwards' }}>
        <button className="flex flex-1 items-center gap-3 text-start" onClick={() => { setAdhkarFilter(kind); setTab('adhkar'); setPhase('out'); }}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-400/20 text-gold-200"><Icon size={22} /></span>
          <span><span className="block text-sm font-bold">{kind === 'morning' ? 'أذكار الصباح' : 'أذكار المساء'}</span><span className="block text-[11px] text-primary-100">اضغط لتبدأ</span></span>
        </button>
        <button onClick={() => setPhase('out')} className="text-primary-200" aria-label="إغلاق"><X size={16} /></button>
      </div>
    </div>
  );
}
