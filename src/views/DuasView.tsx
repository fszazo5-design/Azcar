import { useState } from 'react';
import { GraduationCap, Plane, Wallet, CloudRain, Heart } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { duas, duaCategories } from '@/data/duas';
import { DuaCard } from '@/components/DuaCard';

const categoryIcons: Record<string, typeof GraduationCap> = {
  'الامتحانات': GraduationCap,
  'السفر': Plane,
  'الرزق': Wallet,
  'الهم والحزن': CloudRain,
};

export function DuasView() {
  const [active, setActive] = useState<string>(duaCategories[0]);

  const filtered = duas.filter((d) => d.category === active);

  return (
    <div className="px-4 py-4">
      <PageHero icon={Heart} title="الأدعية" hint="اختر الموقف المناسب لتجد الدعاء المناسب" />

      {/* Category cards */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        {duaCategories.map((cat) => {
          const Icon = categoryIcons[cat] ?? GraduationCap;
          const isActive = active === cat;
          return (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`flex items-center gap-3 rounded-2xl p-4 text-start transition-all active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-700/30 ring-1 ring-gold-300/50'
                  : 'border border-gold-200/60 bg-white/90 dark:border-gold-300/15 dark:bg-white/[0.05]'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isActive
                    ? 'bg-white/20'
                    : 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
                }`}
              >
                <Icon size={20} />
              </div>
              <span className={`text-sm font-medium ${isActive ? 'text-white' : 'text-gray-700 dark:text-gray-200'}`}>
                {cat}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dua cards */}
      <div className="space-y-3">
        {filtered.map((dua, i) => (
          <DuaCard key={dua.id} dua={dua} index={i} />
        ))}
      </div>
    </div>
  );
}
