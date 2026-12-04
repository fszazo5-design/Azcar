import { useEffect, useRef, useState } from 'react';
import { BookOpen, ListMusic, LoaderCircle, Pause, Play, Radio, RotateCcw, SkipBack, SkipForward, Square, WifiOff, Download, Trash2, CheckCircle2 } from 'lucide-react';
import { bundledReciters, getReciters, getSurah, getSurahs, reciterAudioUrl, type Reciter, type SurahDetails, type SurahSummary } from '@/lib/api';
import { PageHero } from '@/components/PageHero';
import { PACK_RECITERS, countAllSaved, deleteAll, downloadPack, countSaved, deleteSurah, downloadKey, downloadSurah, savedBlobUrl } from '@/lib/offlineAudio';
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
  const [continuous, setContinuous] = useLocalStorage<boolean>('nour-continuous', true);
  const preloadRef = useRef<HTMLAudioElement | null>(null);
  const continuousRef = useRef(continuous);
  continuousRef.current = continuous;
  const audioRef = useRef<HTMLAudioElement>(null);
  const blobRef = useRef<string | null>(null);
  const [saved, setSaved] = useState(0);
  const [dlDone, setDlDone] = useState<number | null>(null);
  const [dlError, setDlError] = useState(false);
  const dlCtl = useRef<AbortController | null>(null);
  const [packSaved, setPackSaved] = useState(0);
  const [packDone, setPackDone] = useState<number | null>(null);
  const [packError, setPackError] = useState(false);
  const packCtl = useRef<AbortController | null>(null);
  const packInfo = PACK_RECITERS[reciter.id];
  useEffect(() => { setPackSaved(0); void countAllSaved(reciter.id).then(setPackSaved); }, [reciter.id]);
  const startPack = async () => {
    if (!surahs.length) return;
    const ctl = new AbortController(); packCtl.current = ctl; setPackError(false); setPackDone(0);
    try { await downloadPack(reciter.id, surahs.map((x) => x.numberOfAyahs), setPackDone, ctl.signal); }
    catch (e) { if ((e as Error).name !== 'AbortError') setPackError(true); }
    setPackDone(null); void countAllSaved(reciter.id).then(setPackSaved); refreshSaved();
  };
  const removePack = async () => { await deleteAll(reciter.id); setPackSaved(0); refreshSaved(); };
  const refreshSaved = () => { void countSaved(reciter.id, surahNumber).then(setSaved); };
  useEffect(() => { dlCtl.current?.abort(); setDlDone(null); setDlError(false); setSaved(0); refreshSaved(); }, [reciter.id, surahNumber]); // eslint-disable-line react-hooks/exhaustive-deps
  const startDownload = async () => {
    if (!surah) return;
    const ctl = new AbortController(); dlCtl.current = ctl; setDlError(false); setDlDone(0);
    try { await downloadSurah(reciter, surahNumber, surah.ayahs.length, setDlDone, ctl.signal); }
    catch (e) { if ((e as Error).name !== 'AbortError') setDlError(true); }
    setDlDone(null); refreshSaved();
  };
  const removeDownload = async () => { await deleteSurah(reciter.id, surahNumber); refreshSaved(); };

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
    const remoteUrl = reciterAudioUrl(reciter, surahNumber, activeAyah, ayah.number);
    let cancelled = false;
    void savedBlobUrl(reciter.id, surahNumber, activeAyah).then((local) => {
      if (cancelled) { if (local) URL.revokeObjectURL(local); return; }
      if (blobRef.current) URL.revokeObjectURL(blobRef.current);
      blobRef.current = local;
      player.src = local ?? remoteUrl;
      player.load();
      void player.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    });
    // حمّل الآية التالية مسبقا ليكون الانتقال سلسا
    const nextAyah = surah.ayahs[activeAyah];
    if (nextAyah) {
      if (!preloadRef.current) preloadRef.current = new Audio();
      preloadRef.current.preload = 'auto';
      preloadRef.current.src = reciterAudioUrl(reciter, surahNumber, activeAyah + 1, nextAyah.number);
    }
    document.getElementById(`ayah-${activeAyah}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if ('mediaSession' in navigator) {
      const name = surahs.find((item) => item.number === surahNumber)?.name ?? '';
      navigator.mediaSession.metadata = new MediaMetadata({ title: `${name} - آية ${activeAyah}`, artist: reciter.name, album: 'بصيرتي' });
      navigator.mediaSession.setActionHandler('play', () => { void audioRef.current?.play(); });
      navigator.mediaSession.setActionHandler('pause', () => { audioRef.current?.pause(); });
      navigator.mediaSession.setActionHandler('nexttrack', () => goNext());
      navigator.mediaSession.setActionHandler('previoustrack', () => goPrev());
    }
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAyah, reciter, surah, surahNumber]);

  const currentName = surahs.find((item) => item.number === surahNumber)?.name ?? 'سورة الفاتحة';
  const currentAyah = activeAyah && surah ? surah.ayahs[activeAyah - 1] : null;

  const total = surah?.ayahs.length ?? 0;
  const goNext = () => setActiveAyah((cur) => (cur && cur < total ? cur + 1 : cur));
  const goPrev = () => setActiveAyah((cur) => (cur && cur > 1 ? cur - 1 : cur));
  const stopAll = () => { audioRef.current?.pause(); setPlaying(false); setActiveAyah(null); };
  const onEnded = () => {
    if (continuousRef.current && activeAyah && activeAyah < total) setActiveAyah(activeAyah + 1);
    else setPlaying(false);
  };
  const onAudioError = () => {
    setPlaying(false);
    // تخطَّ آية تعذر تحميلها أثناء التشغيل المتتابع بدل التوقف
    if (continuousRef.current && activeAyah && activeAyah < total) { setActiveAyah(activeAyah + 1); return; }
    setAudioError(true);
  };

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
    <div className={`px-4 py-4 ${currentAyah ? "pb-40" : ""}`}>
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
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => { setAudioError(false); setActiveAyah(1); }} disabled={!surah} className="btn-primary flex-1"><ListMusic size={17} /> تشغيل السورة كاملة</button>
          <button type="button" role="switch" aria-checked={continuous} onClick={() => setContinuous(!continuous)} className={`rounded-full px-3 py-2 text-xs font-medium ${continuous ? 'bg-gold-100 text-gold-600 ring-1 ring-gold-300' : 'bg-primary-50 text-primary-800 dark:bg-white/10 dark:text-primary-100'}`}>متابعة تلقائية: {continuous ? 'تعمل' : 'متوقفة'}</button>
        </div>
        {packInfo && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gold-300/60 px-3 py-2 text-xs" data-testid="pack-box">
            {packDone !== null ? (
              <><LoaderCircle size={15} className="animate-spin" /> <span>جارٍ تحميل القرآن كاملاً: سورة {packDone} / 114</span>
                <button type="button" className="mr-auto rounded-full bg-primary-50 px-3 py-1 dark:bg-white/10" onClick={() => packCtl.current?.abort()}>إيقاف مؤقت</button></>
            ) : packSaved >= 6236 ? (
              <><CheckCircle2 size={15} className="text-primary-600" /> <span>القرآن كامل محفوظ بصوت {packInfo.label}</span>
                <button type="button" className="mr-auto flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1 dark:bg-white/10" onClick={() => void removePack()}><Trash2 size={13} /> حذف</button></>
            ) : (
              <><Download size={15} /> <span>القرآن كامل بدون إنترنت بصوت {packInfo.label} (حوالي {packInfo.approxMb} ميجا، يفضّل واي فاي){packSaved > 0 ? ' · محمّل جزء منه' : ''}</span>
                <button type="button" className="mr-auto rounded-full bg-gold-500 px-3 py-1 font-medium text-white" onClick={() => void startPack()}>{packSaved > 0 ? 'أكمل التحميل' : 'تحميل القرآن كاملاً'}</button></>
            )}
            {packError && <span className="w-full text-red-600">توقف التحميل، تأكد من الإنترنت واضغط أكمل التحميل</span>}
          </div>
        )}
        {surah && (downloadKey(reciter) ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-primary-50 px-3 py-2 text-xs dark:bg-white/10" data-testid="dl-box">
            {dlDone !== null ? (
              <><LoaderCircle size={15} className="animate-spin" /> <span>جارٍ التحميل {dlDone} / {surah.ayahs.length}</span>
                <button type="button" className="mr-auto rounded-full bg-white px-3 py-1 dark:bg-white/10" onClick={() => dlCtl.current?.abort()}>إلغاء</button></>
            ) : saved >= surah.ayahs.length ? (
              <><CheckCircle2 size={15} className="text-primary-600" /> <span>محفوظة للاستماع بدون نت بصوت {reciter.name}</span>
                <button type="button" className="mr-auto flex items-center gap-1 rounded-full bg-white px-3 py-1 dark:bg-white/10" onClick={() => void removeDownload()}><Trash2 size={13} /> حذف</button></>
            ) : (
              <><Download size={15} /> <span>{saved > 0 ? `محفوظ ${saved} من ${surah.ayahs.length} آية` : 'استمع بدون إنترنت'}</span>
                <button type="button" className="mr-auto rounded-full bg-primary-600 px-3 py-1 font-medium text-white" onClick={() => void startDownload()}>{saved > 0 ? 'أكمل التحميل' : 'تحميل السورة بصوت هذا القارئ'}</button></>
            )}
            {dlError && <span className="w-full text-red-600">تعذّر التحميل، تأكد من الإنترنت وأعد المحاولة</span>}
          </div>
        ) : <p className="text-xs text-gray-400">هذا القارئ للتشغيل المباشر فقط. اختر قارئًا آخر للتحميل.</p>)}
        <div className="flex items-center gap-2 text-xs text-gray-400"><Radio size={14} className="text-primary-500" /> اضغط تشغيل لبدء الصوت مباشرة من الإنترنت</div>
        {currentAyah && (
          <div className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-2xl rounded-2xl border border-gold-300/60 bg-white/95 p-3 shadow-2xl backdrop-blur dark:bg-primary-950/95">
            <audio ref={audioRef} className="h-9 w-full" controls preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={onEnded} onError={onAudioError}>
              <track kind="captions" />
            </audio>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-xs text-gray-500 dark:text-gray-300">الآية {activeAyah} من {total}{playing ? ' — قيد التشغيل' : ''}</p>
              <div className="flex items-center gap-1">
                <button type="button" onClick={goPrev} className="icon-btn bg-primary-50 text-primary-700 dark:bg-white/10 dark:text-primary-100" aria-label="الآية السابقة"><SkipForward size={16} /></button>
                <button type="button" onClick={() => toggleAyah(activeAyah!)} className="icon-btn bg-primary-600 text-white" aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
                <button type="button" onClick={goNext} className="icon-btn bg-primary-50 text-primary-700 dark:bg-white/10 dark:text-primary-100" aria-label="الآية التالية"><SkipBack size={16} /></button>
                <button type="button" onClick={stopAll} className="icon-btn bg-primary-50 text-primary-700 dark:bg-white/10 dark:text-primary-100" aria-label="إيقاف"><Square size={16} /></button>
              </div>
            </div>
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
              <div id={`ayah-${ayah.numberInSurah}`} className={`card ${isActive ? 'ring-2 ring-gold-400 bg-gold-50/80 dark:bg-gold-400/10' : ''}`} key={ayah.numberInSurah}>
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
