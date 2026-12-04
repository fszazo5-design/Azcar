import { ArrowRight, Moon, Sun } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { TabKey } from '@/types';

const titles: Record<TabKey, string> = {
  home: 'بصيرتي', quran: 'القرآن الكريم', adhkar: 'الأذكار', duas: 'الأدعية',
  library: 'المكتبة', settings: 'الإعدادات', stories: 'قصص القرآن',
};

export function Header() {
  const { settings, toggleTheme, tab, setTab } = useApp();
  const home = tab === 'home';
  return (
    <header className="sticky top-0 z-40 border-b border-primary-900/10 bg-white/90 backdrop-blur dark:border-white/10 dark:bg-gray-900/90">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          {!home && (
            <button onClick={() => setTab('home')} className="icon-btn bg-primary-50 text-primary-700 dark:bg-white/10 dark:text-primary-200" aria-label="الرئيسية">
              <ArrowRight size={20} />
            </button>
          )}
          <h1 className="text-lg font-extrabold text-primary-800 dark:text-primary-100">{titles[tab]}</h1>
        </div>
        <button onClick={toggleTheme} className="icon-btn bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300" aria-label="تبديل الوضع">
          {settings.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
}
