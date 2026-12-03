import { useEffect, useRef, useState } from 'react';
import { BookOpen, LoaderCircle, Pause, Play, Radio, RotateCcw, WifiOff } from 'lucide-react';
import { bundledReciters, getReciters, getSurah, getSurahs, reciterAudioUrl, type Reciter, type SurahDetails, type SurahSummary } from '@/lib/api';
import { PageHero } from '@/components/PageHero';
import { useLocalStorage } from '@/hooks/useLocalStorage';

export function QuranView() {
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [surahNumber, setSurahNumber] = useState(1);
  const [reciterId, setReciterId] = useLocalStorage<string>('nour-reciter', 'alafasy');
  const [reciters, setReciters] = useState<Reciter[]>(bundledReciters);
  const reciter = reciters.find((r) => r.id === reciterId) ?? reciters[0];
  const [surah, setSurah] = useState<SurahDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeAyah, setActiveAyah] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    getSurahs()
      .then((items) => { setSurahs(items); setError(false); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { void getReciters().then(setReciters); }, []);

  useEffect(() => {
    setLoading(true);
    setError(false);
    setActiveAyah(null);
    setPlaying(false);
    getSurah(surahNumber, 'ar.alafasy')
      .then((details) => { setSurah(details); setAudioError(false); })
      .catch(() => { setSurah(null); setError(true); })
      .finally(() => setLoading(false));
  }, [surahNumber]);

  useEffect(() => {
    if (activeAyah === null || !surah || !audioRef.current) return;
    const player = audioRef.current;
    const ayah = surah.ayahs[activeAyah - 1];
    player.src = reciterAudioUrl(reciter, surahNumber, activeAyah, ayah.number);
    player.load();
    void player.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [activeAyah, reciter, surah, surahNumber]);

  const currentName = surahs.find((item) => item.number === surahNumber)?.name ?? 'سورة الفاتحة';
  const currentAyah = activeAyah && surah ? surah.ayahs[activeAyah - 1] : null;

  const toggleAyah = (ayahNumber: number) => {
    if (activeAyah === ayahNumber && audioRef.current) {
      if (audioRef.current.paused) void audioRef.current.play().then(() => setPlaying(true));
      else { audioRef.current.pause(); setPlaying(false); }
      return;
    }
    setAudioError(false);
    setActiveAyah(ayahNumber);
  };

  return (
    <div className="px-4 py-4">
      <PageHero icon={BookOpen} title="القرآن الكريم" hint="اختر السورة والقارئ ثم اضغط تشغيل بجوار الآية" />

      <div className="card mb-5 space-y-3">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">السورة</label>
        <select className="input" value={surahNumber} onChange={(e) => setSurahNumber(Number(e.target.value))} disabled={!surahs.length}>
          {surahs.map((item) => <option key={item.number} value={item.number}>{item.number}. {item.name} — {item.numberOfAyahs} آية</option>)}
        </select>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">القارئ</label>
        <div className="-mx-1 flex max-h-44 flex-wrap gap-2 overflow-y-auto px-1 py-1" role="radiogroup" aria-label="القارئ">
          {reciters.map((item) => (
            <button key={item.id} type="button" role="radio" aria-checked={item.id === reciter.id} onClick={() => setReciterId(item.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition active:scale-95 ${item.id === reciter.id ? 'bg-primary-600 text-white shadow' : 'bg-primary-50 text-primary-800 dark:bg-white/10 dark:text-primary-100'}`}>
              {item.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400"><Radio size={14} className="text-primary-500" /> اضغط تشغيل لبدء الصوت مباشرة من الإنترنت</div>
        {currentAyah && (
          <div className="sticky top-2 z-20 rounded-2xl border border-gold-300/50 bg-white/95 p-3 shadow-lg backdrop-blur dark:bg-primary-900/80">
            <audio ref={audioRef} className="h-9 w-full" controls preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => { setAudioError(true); setPlaying(false); }}>
              <track kind="captions" />
            </audio>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-300">الآية رقم {activeAyah}{playing ? ' — قيد التشغيل' : ''}</p>
          </div>
        )}
        {audioError && <p className="text-xs text-error-600 dark:text-error-300">تعذر تشغيل هذا المقطع. تحقق من الإنترنت ثم جرّب مرة أخرى.</p>}
      </div>

      {loading && <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500"><LoaderCircle className="animate-spin" size={20} /> جارٍ تحميل السورة...</div>}
      {error && !loading && <div className="card mb-4 flex items-center gap-2 text-sm text-warning-700 dark:text-warning-300"><WifiOff size={18} /> تعذر الاتصال بالمصدر الآن. جرّب مرة أخرى عند توفر الإنترنت.</div>}
      {surah && !loading && (
        <div className="space-y-3">
          <div className="page-hero mb-3 text-center"><div className="relative z-10"><p className="text-[11px] text-gold-200">{surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {surah.ayahs.length} آية</p><h3 className="gold-text mt-1 text-3xl font-extrabold">{currentName}</h3>{surahNumber !== 1 && surahNumber !== 9 && <p className="font-quran mt-3 text-lg text-gold-100">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>}</div></div>
          {surah.ayahs.map((ayah) => {
            const isActive = activeAyah === ayah.numberInSurah;
            return (
              <div className={`card ${isActive ? 'ring-2 ring-gold-400 bg-gold-50/80 dark:bg-gold-400/10' : ''}`} key={ayah.numberInSurah}>
                <div className="mb-3 flex items-start gap-3"><span className="relative flex h-9 w-9 shrink-0 items-center justify-center text-[11px] font-extrabold text-gold-600 dark:text-gold-200"><svg viewBox="0 0 36 36" className="absolute inset-0" aria-hidden><path d="M18 1l4.5 4.2 6.1-.5 1 6.1 5 3.6-2.4 5.7 2.4 5.7-5 3.6-1 6.1-6.1-.5L18 35l-4.5-4.2-6.1.5-1-6.1-5-3.6 2.4-5.7L.4 14.3l5-3.6 1-6.1 6.1.5z" fill="none" stroke="#d1a53d" strokeWidth="1.4"/></svg><span className="relative">{ayah.numberInSurah}</span></span><p className="font-quran text-[1.35rem] leading-[2.3] text-gray-800 dark:text-gray-100">{ayah.text.replace(/^\uFEFF/, '')}</p></div>
                <button type="button" onClick={() => toggleAyah(ayah.numberInSurah)} className="btn-primary w-full" aria-label={`${isActive && playing ? 'إيقاف' : 'تشغيل'} الآية ${ayah.numberInSurah}`}>
                  {isActive && playing ? <Pause size={17} /> : <Play size={17} />}
                  {isActive && playing ? 'إيقاف التلاوة' : 'تشغيل التلاوة'}
                </button>
              </div>
            );
          })}
        </div>
      )}
      {!surahs.length && !loading && <div className="card text-center text-sm text-gray-500"><RotateCcw className="mx-auto mb-2" size={20} />لا توجد بيانات للعرض حالياً.</div>}
    </div>
  );
}
