import { useState } from 'react';
import { BellRing, BookOpenText, ScrollText, Sunrise, type LucideIcon } from 'lucide-react';
import { requestNotificationPermission } from '@/lib/notifications';
import { useApp } from '@/context/AppContext';

const slides: { icon: LucideIcon; title: string; text: string; tone: string }[] = [
  { icon: Sunrise, title: 'أذكارك كاملة', text: 'أذكار الصباح والمساء وبعد الصلاة، بالعدّاد والفضل، وتعمل بلا إنترنت.', tone: 'from-gold-400 to-gold-600' },
  { icon: BookOpenText, title: 'قرآن بأصوات كثيرة', text: 'أكثر من ٢٨ قارئًا، واستمع آية بآية، وانتقل بين السور بسهولة.', tone: 'from-primary-400 to-primary-700' },
  { icon: ScrollText, title: 'وقفات مع القصص', text: 'تدبّر قصص الأنبياء وأصحاب الكهف وغيرهم في صفحة هادئة للقراءة.', tone: 'from-emerald-500 to-teal-800' },
  { icon: BellRing, title: 'تذكير لطيف', text: 'نذكّرك بأذكار الصباح والمساء في وقتها. يمكنك تغيير ذلك لاحقًا من الإعدادات.', tone: 'from-rose-500 to-red-800' },
];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const { updateSettings } = useApp();
  const s = slides[i];
  const Icon = s.icon;
  const last = i === slides.length - 1;
  const enableReminders = async () => {
    if (await requestNotificationPermission()) updateSettings({ morningNotification: true, eveningNotification: true });
    onDone();
  };
  return (
    <div className="fixed inset-0 z-[90] flex flex-col overflow-hidden text-white" style={{ background: 'radial-gradient(120% 80% at 50% 20%, #0c6446, #062d20 60%, #021510)' }}>
      <div className="pattern pointer-events-none absolute inset-0 opacity-15" aria-hidden />
      <button onClick={onDone} className="relative z-10 self-start px-5 pt-6 text-sm text-primary-100">تخطّي</button>
      <div key={i} className="relative z-10 flex flex-1 flex-col items-center justify-center px-8 text-center" style={{ animation: 'riseIn .5s both' }}>
        <span className={`mb-8 flex h-32 w-32 items-center justify-center rounded-[2.2rem] bg-gradient-to-br ${s.tone} shadow-2xl ring-4 ring-white/10`}><Icon size={60} /></span>
        <h2 className="text-3xl font-extrabold">{s.title}</h2>
        <p className="mt-3 max-w-xs text-base leading-relaxed text-primary-100">{s.text}</p>
      </div>
      <div className="relative z-10 px-6 pb-8">
        <div className="mb-5 flex justify-center gap-2">{slides.map((_, k) => <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-7 bg-gold-300' : 'w-2 bg-white/30'}`} />)}</div>
        {last ? (
          <div className="flex flex-col gap-2">
            <button onClick={() => void enableReminders()} className="rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 py-3.5 font-extrabold text-primary-950 shadow-lg active:scale-95">فعّل التذكير وابدأ</button>
            <button onClick={onDone} className="py-2 text-sm text-primary-100">ابدأ بدون تذكير</button>
          </div>
        ) : (
          <button onClick={() => setI(i + 1)} className="w-full rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 py-3.5 font-extrabold text-primary-950 shadow-lg active:scale-95">التالي</button>
        )}
      </div>
    </div>
  );
}
