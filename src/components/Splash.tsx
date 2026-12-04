import { useEffect, useState } from 'react';

const sparks = [[12, 18], [80, 12], [22, 70], [88, 62], [50, 88], [70, 36], [8, 44]];

/** شاشة البداية: نجمة تعبر السماء ثم يظهر الهلال والشعار. تُغلق وحدها أو باللمس. */
export function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const t1 = window.setTimeout(() => setLeaving(true), 2600);
    const t2 = window.setTimeout(onDone, 3050);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [onDone]);
  return (
    <div onClick={() => { setLeaving(true); window.setTimeout(onDone, 250); }} role="presentation"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden text-white"
      style={{ background: 'radial-gradient(120% 80% at 50% 30%, #0c6446 0%, #062d20 55%, #021510 100%)', animation: leaving ? 'fadeOut .45s ease forwards' : undefined }}>
      <div className="pattern pointer-events-none absolute inset-0 opacity-20" aria-hidden />
      {sparks.map(([x, y], i) => (
        <span key={i} className="tw absolute h-1.5 w-1.5 rounded-full bg-gold-200" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.3}s` }} aria-hidden />
      ))}
      <span className="star-streak" style={{ top: '12%', left: '-10%', ['--dx' as string]: '230px', ['--dy' as string]: '190px' }} aria-hidden />
      <svg viewBox="0 0 128 128" className="relative h-36 w-36" style={{ animation: 'drawIn .9s .75s cubic-bezier(.2,.9,.3,1.2) both' }} aria-hidden>
        <circle cx="64" cy="64" r="60" fill="none" stroke="#d1a53d" strokeOpacity=".5" strokeWidth="1.5" />
        <circle cx="64" cy="64" r="52" fill="rgba(255,255,255,.04)" stroke="#d1a53d" strokeOpacity=".25" />
        <path d="M77 24c-22 6-35 29-29 51 5 20 25 33 46 28-8 9-20 14-33 12-25-3-43-26-39-51 4-24 27-42 52-40 1 0 2 0 3 0Z" fill="#fff" />
        <path d="m91 31 4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" fill="#fde68a" />
      </svg>
      <h1 className="gold-text relative mt-5 text-6xl font-extrabold" style={{ animation: 'riseIn .7s 1.3s both' }}>بصيرتي</h1>
      <p className="relative mt-2 text-sm text-primary-100" style={{ animation: 'riseIn .7s 1.55s both' }}>أذكار وقرآن وطمأنينة</p>
      <p className="font-quran relative mt-10 px-8 text-center text-lg text-gold-100" style={{ animation: 'riseIn .7s 1.9s both' }}>﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾</p>
    </div>
  );
}
