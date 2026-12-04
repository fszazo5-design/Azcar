import { BookOpenText, Heart, Library, Mic2, Settings, Sparkles, Sunrise, ScrollText, Sunset, type LucideIcon } from 'lucide-react';
import { UpdateBanner } from '@/components/UpdateBanner';
import { ShootingCard } from '@/components/ShootingCard';
import { useApp } from '@/context/AppContext';
import { vibrateClick } from '@/lib/vibrate';
import type { AdhkarFilter, TabKey } from '@/types';

interface Tile { label: string; hint: string; icon: LucideIcon; tab: TabKey; filter?: AdhkarFilter; tone: string }

const tiles: Tile[] = [
  { label: 'القرآن الكريم', hint: 'تلاوة آية بآية', icon: BookOpenText, tab: 'quran', tone: 'from-primary-500 to-primary-800' },
  { label: 'أذكار الصباح', hint: 'الأذكار كاملة', icon: Sunrise, tab: 'adhkar', filter: 'morning', tone: 'from-gold-400 to-gold-600' },
  { label: 'أذكار المساء', hint: 'اختم يومك بذكر', icon: Sunset, tab: 'adhkar', filter: 'evening', tone: 'from-orange-400 to-rose-600' },
  { label: 'بعد الصلاة', hint: 'تسبيح وأذكار', icon: Sparkles, tab: 'adhkar', filter: 'after_prayer', tone: 'from-sky-500 to-indigo-700' },
  { label: 'قصص القرآن', hint: 'وقفات وتدبّر', icon: ScrollText, tab: 'stories', tone: 'from-emerald-500 to-teal-800' },
  { label: 'القرّاء', hint: 'أصوات متعددة', icon: Mic2, tab: 'quran', tone: 'from-fuchsia-500 to-purple-800' },
  { label: 'الأدعية', hint: 'من الكتاب والسنة', icon: Heart, tab: 'duas', tone: 'from-rose-500 to-red-800' },
  { label: 'المكتبة', hint: 'فوائد ومعلومات', icon: Library, tab: 'library', tone: 'from-amber-500 to-orange-800' },
  { label: 'الإعدادات', hint: 'المظهر والتنبيهات', icon: Settings, tab: 'settings', tone: 'from-slate-500 to-slate-800' },
];

function hijriDate(): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  } catch { return ''; }
}

export function HomeView() {
  const { setTab, setAdhkarFilter } = useApp();
  const go = (t: Tile) => {
    vibrateClick();
    if (t.filter) setAdhkarFilter(t.filter);
    setTab(t.tab);
  };
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'صباح الخير' : hour < 17 ? 'طاب يومك' : 'مساء الخير';
  return (
    <div className="px-4 pb-10 pt-4">
      <ShootingCard />
      <UpdateBanner />
      <section className="relative -mx-2 mb-4 text-white" style={{ aspectRatio: '720 / 400' }}>
        <img src="/art/hero-card.svg" alt="" aria-hidden className="absolute inset-0 h-full w-full select-none" draggable={false} />
        <div className="absolute inset-0 flex flex-col justify-between px-[9%] pb-[15%] pt-[9%]">
          <div>
            <p className="text-sm text-gold-200">{greeting}</p>
            <h2 className="gold-text mt-0.5 text-4xl font-extrabold leading-tight">نور</h2>
            <p className="mt-1 text-xs text-primary-100">{hijriDate()}</p>
          </div>
          <p className="font-quran text-[15px] leading-loose text-gold-100">﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾</p>
        </div>
      </section>

      <div className="ornament mb-4">الأقسام</div>
      <div className="grid grid-cols-3 gap-3">
        {tiles.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.label} onClick={() => go(t)} className="tile group flex flex-col items-center gap-2 rounded-3xl border border-gold-200/70 bg-white/95 p-3 pb-3.5 text-center shadow-[0_8px_20px_-12px_rgba(8,61,44,.5)] active:scale-95 dark:border-gold-300/20 dark:bg-white/[0.05]">
              <span className={`flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-br ${t.tone} text-white shadow-lg ring-2 ring-white/20`}><Icon size={28} strokeWidth={2} /></span>
              <span className="text-[13px] font-bold leading-tight text-gray-800 dark:text-gray-100">{t.label}</span>
              <span className="text-[10px] leading-tight text-gray-400">{t.hint}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
