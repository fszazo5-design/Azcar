import type { Reciter } from '@/lib/api';

/** مفاتيح everyayah (تدعم CORS فيمكن حفظ الملفات) للقرّاء الذين يعملون من مصدر آخر في التشغيل المباشر. */
const DL_KEYS: Record<string, string> = {
  alafasy: 'Alafasy_64kbps', husary: 'Husary_64kbps', 'husary-mujawwad': 'Husary_Mujawwad_64kbps',
  abdulbasit: 'AbdulSamad_64kbps_QuranExplorer.Com', sudais: 'Abdurrahmaan_As-Sudais_64kbps',
  shuraim: 'Saood_ash-Shuraym_64kbps', maher: 'Maher_AlMuaiqly_64kbps', hudhaify: 'Hudhaify_64kbps',
  shaatree: 'Abu_Bakr_Ash-Shaatree_64kbps', basfar: 'Abdullah_Basfar_64kbps', rifai: 'Hani_Rifai_64kbps',
  ayyoub: 'Muhammad_Ayyoub_64kbps', jibreel: 'Muhammad_Jibreel_64kbps', aymanswoaid: 'Ayman_Sowaid_64kbps',
};

export function downloadKey(r: Reciter): string | null {
  return r.source === 'ea' ? r.key : DL_KEYS[r.id] ?? null;
}

const pad = (n: number, w = 3) => String(n).padStart(w, '0');
const fileUrl = (key: string, surah: number, ayah: number) => `https://everyayah.com/data/${key}/${pad(surah)}${pad(ayah)}.mp3`;
const idOf = (rid: string, surah: number, ayah: number) => `${rid}/${pad(surah)}/${pad(ayah)}`;

let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!dbp) dbp = new Promise((res, rej) => {
    const q = indexedDB.open('basiirati-audio', 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('a'); };
    q.onsuccess = () => res(q.result);
    q.onerror = () => rej(q.error);
  });
  return dbp;
}
const wrap = <T,>(req: IDBRequest<T>) => new Promise<T>((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });

export async function countSaved(rid: string, surah: number): Promise<number> {
  try {
    const d = await db();
    const range = IDBKeyRange.bound(`${rid}/${pad(surah)}/`, `${rid}/${pad(surah)}/\uffff`);
    return await wrap(d.transaction('a').objectStore('a').count(range));
  } catch { return 0; }
}

export async function savedBlobUrl(rid: string, surah: number, ayah: number): Promise<string | null> {
  try {
    const d = await db();
    const blob = await wrap(d.transaction('a').objectStore('a').get(idOf(rid, surah, ayah))) as Blob | undefined;
    return blob ? URL.createObjectURL(blob) : null;
  } catch { return null; }
}

export async function downloadSurah(r: Reciter, surah: number, total: number, onProgress: (done: number) => void, signal: AbortSignal): Promise<void> {
  const key = downloadKey(r);
  if (!key) throw new Error('no-download-source');
  try { await navigator.storage?.persist?.(); } catch { /* optional */ }
  const d = await db();
  let done = 0;
  for (let ayah = 1; ayah <= total; ayah++) {
    if (signal.aborted) throw new DOMException('aborted', 'AbortError');
    const id = idOf(r.id, surah, ayah);
    const have = await wrap(d.transaction('a').objectStore('a').count(id));
    if (!have) {
      let blob: Blob | null = null;
      for (let t = 0; t < 3 && !blob; t++) {
        try {
          const res = await fetch(fileUrl(key, surah, ayah), { signal });
          if (res.ok) blob = await res.blob();
        } catch (e) { if ((e as Error).name === 'AbortError') throw e; }
      }
      if (!blob) throw new Error('download-failed');
      await wrap(d.transaction('a', 'readwrite').objectStore('a').put(blob, id));
    }
    onProgress(++done);
  }
}

export async function deleteSurah(rid: string, surah: number): Promise<void> {
  const d = await db();
  await wrap(d.transaction('a', 'readwrite').objectStore('a').delete(IDBKeyRange.bound(`${rid}/${pad(surah)}/`, `${rid}/${pad(surah)}/\uffff`)));
}

/** حزم القرآن الكامل: ملف لكل سورة بصيغة Opus أحادي 16kbps، تُنزَّل مرة واحدة وتُخزَّن آية بآية. */
export const PACK_BASE = 'https://noor-app.fszazo5.workers.dev/pack';
export const PACK_RECITERS: Record<string, { label: string; approxMb: number }> = { maher: { label: 'ماهر المعيقلي', approxMb: 157 }, alafasy: { label: 'مشاري العفاسي', approxMb: 230 } };

export async function countAllSaved(rid: string): Promise<number> {
  try {
    const d = await db();
    return await wrap(d.transaction('a').objectStore('a').count(IDBKeyRange.bound(`${rid}/`, `${rid}/\uffff`)));
  } catch { return 0; }
}

export async function surahSaved(rid: string, surah: number, total: number): Promise<boolean> {
  return (await countSaved(rid, surah)) >= total;
}

export async function downloadPack(rid: string, ayahCounts: number[], onSurah: (doneSurahs: number) => void, signal: AbortSignal): Promise<void> {
  try { await navigator.storage?.persist?.(); } catch { /* optional */ }
  const d = await db();
  for (let s = 1; s <= 114; s++) {
    if (signal.aborted) throw new DOMException('aborted', 'AbortError');
    if (await surahSaved(rid, s, ayahCounts[s - 1])) { onSurah(s); continue; }
    let buf: ArrayBuffer | null = null;
    for (let t = 0; t < 3 && !buf; t++) {
      try {
        const res = await fetch(`${PACK_BASE}/${rid}/${pad(s)}.bin`, { signal });
        if (res.ok) buf = await res.arrayBuffer();
      } catch (e) { if ((e as Error).name === 'AbortError') throw e; }
    }
    if (!buf) throw new Error('pack-failed');
    const view = new DataView(buf);
    const n = view.getUint32(0);
    if (n !== ayahCounts[s - 1]) throw new Error('pack-mismatch');
    let off = 4 + n * 4;
    const tx = d.transaction('a', 'readwrite');
    const store = tx.objectStore('a');
    for (let i = 0; i < n; i++) {
      const len = view.getUint32(4 + i * 4);
      store.put(new Blob([buf.slice(off, off + len)], { type: 'audio/ogg; codecs=opus' }), idOf(rid, s, i + 1));
      off += len;
    }
    await new Promise<void>((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
    onSurah(s);
  }
}

export async function deleteAll(rid: string): Promise<void> {
  const d = await db();
  await wrap(d.transaction('a', 'readwrite').objectStore('a').delete(IDBKeyRange.bound(`${rid}/`, `${rid}/\uffff`)));
}
