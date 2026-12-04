import { create } from 'zustand';
import { dictionaries, type Dict, type Lang } from '../features/farms/dashboardCopy';

const KEY = 'mkulima.lang';
function initial(): Lang {
  try { const v = localStorage.getItem(KEY); if (v === 'en' || v === 'sw') return v; } catch { /* no storage */ }
  return 'en';
}
export const useLang = create<{ lang: Lang; setLang: (l: Lang) => void }>((set) => ({
  lang: initial(),
  setLang: (lang) => {
    try { localStorage.setItem(KEY, lang); } catch { /* ignore */ }
    document.documentElement.lang = lang;
    set({ lang });
  },
}));
export function useT(): { t: Dict; lang: Lang } {
  const lang = useLang((s) => s.lang);
  return { t: dictionaries[lang], lang };
}