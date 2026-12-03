import { useEffect, useState } from 'react';
import { ArrowRight, Castle, Flame, Fish, Flower, Gem, Heart, LoaderCircle, Lightbulb, Moon, ScrollText, Shield, Ship, Sprout, Swords, Trees, Users, Waves, Wind, Compass, Landmark, Scale, CloudLightning, Crown, Mountain, Baby, WifiOff, type LucideIcon } from 'lucide-react';
import { getStories, getStory, type StoryDetail, type StoryIndexItem } from '@/lib/api';
import { PageHero } from '@/components/PageHero';
import { useLocalStorage } from '@/hooks/useLocalStorage';

const icons: Record<string, LucideIcon> = {
  sprout: Sprout, ship: Ship, wind: Wind, mountain: Mountain, flame: Flame, 'cloud-lightning': CloudLightning, scale: Scale, moon: Moon,
  waves: Waves, compass: Compass, landmark: Landmark, castle: Castle, 'heart-pulse': Heart, fish: Fish, crown: Crown, baby: Baby,
  flower: Flower, gem: Gem, swords: Swords, users: Users, 'flame-kindling': Flame, shield: Shield, trees: Trees, lightbulb: Lightbulb,
};
const tones = ['from-emerald-500 to-teal-800', 'from-gold-400 to-gold-600', 'from-sky-500 to-indigo-700', 'from-rose-500 to-red-800', 'from-fuchsia-500 to-purple-800', 'from-amber-500 to-orange-800'];

function StoryReader({ id, onBack }: { id: string; onBack: () => void }) {
  const [story, setStory] = useState<StoryDetail | null>(null);
  const [error, setError] = useState(false);
  const [size, setSize] = useLocalStorage<number>('nour-story-size', 17);
  useEffect(() => {
    setStory(null); setError(false);
    getStory(id).then(setStory).catch(() => setError(true));
    window.scrollTo({ top: 0 });
  }, [id]);
  return (
    <div className="px-4 py-4">
      <div className="mb-4 flex items-center justify-between">
        <button onClick={onBack} className="btn-ghost -ms-2"><ArrowRight size={18} /> القصص</button>
        <div className="flex items-center gap-1 text-sm">
          <button className="icon-btn bg-primary-50 text-primary-700 dark:bg-white/10 dark:text-primary-100" onClick={() => setSize(Math.max(14, size - 1))} aria-label="تصغير الخط">أ-</button>
          <button className="icon-btn bg-primary-50 text-primary-700 dark:bg-white/10 dark:text-primary-100" onClick={() => setSize(Math.min(28, size + 1))} aria-label="تكبير الخط">أ+</button>
        </div>
      </div>
      {!story && !error && <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500"><LoaderCircle className="animate-spin" size={20} /> جارٍ التحميل...</div>}
      {error && <div className="card flex items-center gap-2 text-sm text-warning-700 dark:text-warning-300"><WifiOff size={18} /> تحتاج إلى الإنترنت لقراءة هذه القصة.</div>}
      {story && (
        <article>
          <header className="page-hero mb-5 text-center"><div className="relative z-10"><span className="mx-auto mb-2 block h-px w-24 bg-gradient-to-r from-transparent via-gold-300 to-transparent" /><h2 className="gold-text text-3xl font-extrabold leading-snug">{story.title}</h2><p className="mt-1 text-xs text-primary-100">{story.sub}</p><span className="mx-auto mt-2 block h-px w-24 bg-gradient-to-r from-transparent via-gold-300 to-transparent" /></div></header>
          <div className="space-y-4" style={{ fontSize: size }}>
            {story.paragraphs.map((p, i) => p.kind === 'ayah'
              ? <p key={i} className="font-quran rounded-2xl border border-gold-300/50 border-s-4 border-s-gold-400 bg-gold-50 p-4 leading-[2.3] text-primary-900 dark:bg-white/5 dark:text-gold-100">{p.body}</p>
              : <p key={i} className="leading-[2] text-gray-800 dark:text-gray-100">{p.body}</p>)}
          </div>
          {story.credit && <p className="mt-8 border-t border-gray-200 pt-3 text-center text-xs text-gray-400 dark:border-white/10">{story.credit}</p>}
        </article>
      )}
    </div>
  );
}

export function StoriesView() {
  const [items, setItems] = useState<StoryIndexItem[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { void getStories().then(setItems); }, []);
  if (open) return <StoryReader id={open} onBack={() => setOpen(null)} />;
  return (
    <div className="px-4 py-4">
      <PageHero icon={ScrollText} title="قصص القرآن" hint="وقفات تدبّر مع قصص القرآن الكريم" />
      <div className="grid grid-cols-2 gap-3">
        {(items ?? []).map((s, i) => {
          const Icon = icons[s.icon] ?? ScrollText;
          return (
            <button key={s.id} onClick={() => setOpen(s.id)} className="flex flex-col items-start gap-2 rounded-3xl border border-gold-200/70 bg-white/95 p-3 text-start shadow-[0_8px_20px_-12px_rgba(8,61,44,.5)] active:scale-95 dark:border-gold-300/20 dark:bg-white/[0.05]">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${tones[i % tones.length]} text-white`}><Icon size={22} /></span>
              <span className="text-[13px] font-bold leading-snug text-gray-800 dark:text-gray-100">{s.title}</span>
              <span className="text-[11px] text-gray-400">{s.sub}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
