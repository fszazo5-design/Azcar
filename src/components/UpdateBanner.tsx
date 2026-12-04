import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { checkForUpdate, type UpdateInfo } from '@/lib/update';
import { vibrateClick } from '@/lib/vibrate';

/** يظهر فقط عند وجود إصدار أحدث. الزر يفتح رابط تنزيل الـ APK. */
export function UpdateBanner() {
  const [info, setInfo] = useState<UpdateInfo | null>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => { void checkForUpdate().then(setInfo); }, []);
  if (!info || hidden) return null;
  return (
    <section className="relative mb-4 overflow-hidden rounded-3xl border border-gold-300/60 bg-gradient-to-br from-gold-100 to-gold-50 p-4 shadow-[0_8px_20px_-12px_rgba(8,61,44,.5)] dark:from-gold-400/20 dark:to-primary-900/60 dark:border-gold-300/30" role="status">
      <button onClick={() => setHidden(true)} className="icon-btn absolute start-1 top-1 text-gray-400" aria-label="إخفاء"><X size={16} /></button>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-lg"><Download size={24} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-primary-900 dark:text-gold-100">إصدار جديد متاح{info.name ? ` ${info.name}` : ''}</p>
          {info.notes && <p className="mt-0.5 text-xs leading-relaxed text-gray-600 dark:text-primary-100">{info.notes}</p>}
        </div>
      </div>
      <button onClick={() => { vibrateClick(); window.location.href = info.apkUrl; }} className="btn-primary mt-3 w-full">
        <Download size={17} /> تحديث التطبيق
      </button>
    </section>
  );
}
