import { BookOpenText, Heart, Library, Mic2, Settings, Sparkles, Sunrise, ScrollText, Sunset, type LucideIcon } from 'lucide-react';
import { UpdateBanner } from '@/components/UpdateBanner';
import { ShootingCard } from '@/components/ShootingCard';
import { useApp } from '@/context/AppContext';
import { vibrateClick } from '@/lib/vibrate';
import type { AdhkarFilter, TabKey } from '@/types';

interface Tile { label: string; hint: string; icon: LucideIcon; tab: TabKey; filter?: AdhkarFilter; art: string }

const tiles: Tile[] = [
  { label: 'القرآن الكريم', hint: 'تلاوة آية بآية', icon: BookOpenText, tab: 'quran', art: 'quran' },
  { label: 'أذكار الصباح', hint: 'الأذكار كاملة', icon: Sunrise, tab: 'adhkar', filter: 'morning', art: 'morning' },
  { label: 'أذكار المساء', hint: 'اختم يومك بذكر', icon: Sunset, tab: 'adhkar', filter: 'evening', art: 'evening' },
  { label: 'بعد الصلاة', hint: 'تسبيح وأذكار', icon: Sparkles, tab: 'adhkar', filter: 'after_prayer', art: 'prayer' },
  { label: 'قصص القرآن', hint: 'وقفات وتدبّر', icon: ScrollText, tab: 'stories', art: 'stories' },
  { label: 'القرّاء', hint: 'أصوات متعددة', icon: Mic2, tab: 'quran', art: 'reciters' },
  { label: 'الأدعية', hint: 'من الكتاب والسنة', icon: Heart, tab: 'duas', art: 'duas' },
  { label: 'المكتبة', hint: 'فوائد ومعلومات', icon: Library, tab: 'library', art: 'library' },
  { label: 'الإعدادات', hint: 'المظهر والتنبيهات', icon: Settings, tab: 'settings', art: 'settings' },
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
            <h2 className="gold-text mt-0.5 text-4xl font-extrabold leading-tight">بصيرتي</h2>
            <p className="mt-1 text-xs text-primary-100">{hijriDate()}</p>
          </div>
          <p className="font-quran text-[15px] leading-loose text-gold-100">﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾</p>
        </div>
      </section>

      <div className="ornament mb-4">الأقسام</div>
      <div className="grid grid-cols-3 gap-3">
        {tiles.map((t) => {
          return (
            <button key={t.label} onClick={() => go(t)} className="relative block w-full active:scale-95 transition-transform" style={{ aspectRatio: '300 / 330' }}>
              <img src={`/art/tiles/${t.art}.svg`} alt="" aria-hidden draggable={false} className="absolute inset-0 h-full w-full select-none" />
              <span className="absolute inset-x-[9%] bottom-[14%] flex flex-col items-center text-center text-white">
                <span className="text-[13px] font-extrabold leading-tight">{t.label}</span>
                <span className="mt-0.5 text-[10px] leading-tight text-gold-100/90">{t.hint}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
