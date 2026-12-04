import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { API_BASE } from '@/lib/api';

/** versionCode المطابق لـ android/app/build.gradle (يُستخدم خارج التطبيق الأصلي فقط). */
export const WEB_VERSION_CODE = 3;

export interface UpdateInfo { code: number; name: string; apkUrl: string; notes: string }

/** يرجع معلومات الإصدار الجديد إن وُجد، وإلا null. يفشل بصمت عند عدم وجود إنترنت. */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  try {
    const native = Capacitor.isNativePlatform();
    const forced = location.search.includes('showupdate');
    if (!native && !forced) return null;
    const current = native ? Number((await CapApp.getInfo()).build) : WEB_VERSION_CODE;
    const ctl = new AbortController();
    const t = window.setTimeout(() => ctl.abort(), 6000);
    const res = await fetch(`${API_BASE}/api/version`, { signal: ctl.signal });
    window.clearTimeout(t);
    if (!res.ok) return null;
    const v = (await res.json()) as UpdateInfo;
    return v.code > current && v.apkUrl ? v : null;
  } catch { return null; }
}
