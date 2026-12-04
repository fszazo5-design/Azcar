import type { Dhikr, DhikrCategory, LibraryCard } from '@/types';
import reciterData from '@/data/reciters.json';
import storiesIndex from '@/data/stories-index.json';
import morningData from '@/data/morning.json';
import quranText from '@/data/quran-text.json';
import storiesFull from '@/data/stories-full.json';
import eveningData from '@/data/evening.json';

const QURAN_API = 'https://api.alquran.cloud/v1';
const ADHKAR_BASE = 'https://ahegazy.github.io/muslimKit/json';

export const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'https://noor-api.fszazo5.workers.dev';
const EVERYAYAH = 'https://everyayah.com/data';

export interface Reciter { id: string; name: string; source: 'aq' | 'ea'; key: string }
/** قائمة احتياطية مضمّنة، يستبدلها الخادم عند توفر الاتصال. */
export const bundledReciters = reciterData as Reciter[];

export async function getReciters(): Promise<Reciter[]> {
  try {
    const r = await getJson<{ data: Reciter[] }>(`${API_BASE}/api/reciters`);
    return r.data.length ? r.data : bundledReciters;
  } catch { return bundledReciters; }
}

export function reciterAudioUrl(reciter: Reciter, surah: number, ayahInSurah: number, globalAyah: number): string {
  if (reciter.source === 'ea') return `${EVERYAYAH}/${reciter.key}/${String(surah).padStart(3, '0')}${String(ayahInSurah).padStart(3, '0')}.mp3`;
  const [key, br] = reciter.key.split('@');
  return getAyahAudioUrl(globalAyah, key, br ? Number(br) : 128);
}

export interface StoryIndexItem { id: string; title: string; sub: string; icon: string; paragraphs: number }
export interface StoryDetail { id: string; title: string; sub: string; refs: string; credit?: string; paragraphs: { kind: 'text' | 'ayah'; body: string }[] }
export async function getStories(): Promise<StoryIndexItem[]> {
  try { return (await getJson<{ data: StoryIndexItem[] }>(`${API_BASE}/api/stories`)).data; } catch { return storiesIndex as StoryIndexItem[]; }
}
export async function getStory(id: string): Promise<StoryDetail> {
  try { return (await getJson<{ data: StoryDetail }>(`${API_BASE}/api/stories/${id}`)).data; } catch {
    const local = (storiesFull as unknown as Record<string, StoryDetail>)[id];
    if (local) return local;
    throw new Error('story unavailable offline');
  }
}

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface SurahAudioAyah {
  number: number;
  numberInSurah: number;
  text: string;
  audio: string;
  audioSecondary?: string[];
}

export interface SurahDetails extends SurahSummary {
  ayahs: SurahAudioAyah[];
}

interface AdhkarResponse { title: string; content: { zekr: string; repeat: number; bless?: string }[] }

async function getJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`API ${response.status}`);
    return await response.json() as T;
  } finally {
    window.clearTimeout(timeout);
  }
}

/** رابط CDN مباشر كحل احتياطي عندما لا يعيد المصدر رابط الصوت. */
export function getAyahAudioUrl(ayahNumber: number, reciter: string, bitrate = 128): string {
  return `https://cdn.islamic.network/quran/audio/${bitrate}/${reciter}/${ayahNumber}.mp3`;
}

interface BundledSurah extends SurahSummary { ayahs: [number, string][] }

export async function getSurahs(): Promise<SurahSummary[]> {
  try { return (await getJson<{ data: SurahSummary[] }>(`${QURAN_API}/surah`)).data; } catch {
    return (quranText as BundledSurah[]).map(({ ayahs: _a, ...rest }) => rest);
  }
}

export async function getSurah(number: number, reciter = 'ar.alafasy'): Promise<SurahDetails> {
  let result: { data: SurahDetails };
  try { result = await getJson<{ data: SurahDetails }>(`${QURAN_API}/surah/${number}/${reciter}`); } catch {
    const b = (quranText as BundledSurah[])[number - 1];
    if (!b) throw new Error('surah unavailable offline');
    return { number: b.number, name: b.name, englishName: b.englishName, numberOfAyahs: b.numberOfAyahs, revelationType: b.revelationType,
      ayahs: b.ayahs.map(([n, text], i) => ({ number: n, numberInSurah: i + 1, text, audio: getAyahAudioUrl(n, reciter) })) };
  }
  return {
    ...result.data,
    ayahs: result.data.ayahs.map((ayah) => ({
      ...ayah,
      audio: ayah.audio || getAyahAudioUrl(ayah.number, reciter),
    })),
  };
}

export const bundledMorning: Dhikr[] = (morningData as Dhikr[]).map((d) => ({ ...d, category: 'morning' as const }));

export async function getAdhkar(category: Exclude<DhikrCategory, 'after_prayer'>): Promise<Dhikr[]> {
  if (category === 'morning') {
    try {
      const r = await getJson<{ data: Dhikr[] }>(`${API_BASE}/api/adhkar/morning`);
      if (r.data.length) return r.data.map((d) => ({ ...d, category: 'morning' as const }));
    } catch { /* fall through to the bundled full set */ }
    return bundledMorning;
  }
  const file = 'azkar_massa.json';
  let result: AdhkarResponse;
  try { result = await getJson<AdhkarResponse>(`${ADHKAR_BASE}/${file}`); } catch {
    return (eveningData as { id: string; text: string; count: number; virtue?: string; source: string }[]).map((d) => ({ ...d, category }));
  }
  return result.content.map((item, index) => ({
    id: `api-${category}-${index}`,
    category,
    text: item.zekr,
    count: Number(item.repeat) || 1,
    virtue: item.bless,
    source: 'حصن المسلم',
  }));
}

export async function getInfoCards(endpoint = import.meta.env.VITE_INFO_API_URL): Promise<LibraryCard[]> {
  if (!endpoint) return [];
  const result = await getJson<{ data?: LibraryCard[] } | LibraryCard[]>(endpoint);
  return Array.isArray(result) ? result : result.data ?? [];
}

export const apiSources = {
  quran: 'https://alquran.cloud/api',
  audio: 'https://cdn.islamic.network/quran/audio/128',
  adhkar: 'https://ahegazy.github.io/muslimKit/json/',
};
