'use client';
import {ExternalLink, Gamepad2} from 'lucide-react';

// Public assets must use the same base path as the static Pages site.
const GAME_URL=(process.env.NEXT_PUBLIC_BASE_PATH||'')+'/games/word-solitaire.html';

export function WordSolitaire(){
 return <section className="space-y-4">
  <div className="flex flex-wrap items-end justify-between gap-3">
   <div><span className="tag"><Gamepad2 size={14} className="inline mr-1"/> ИГРЫ</span><h1 className="text-3xl font-extrabold mt-3">Word Solitaire</h1><p className="muted mt-2">Перемещай карты между стопками, открывай закрытые карты и собирай категории. Нажми на карту для перевода. 1 917 слов и выражений · A1–C1.</p></div>
   <a className="btn-soft inline-flex items-center gap-2" href={GAME_URL}>Открыть на весь экран <ExternalLink size={16}/></a>
  </div>
  <iframe src={GAME_URL} title="Word Solitaire — словесный пасьянс" className="block w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#08783b]" style={{height:'clamp(640px, 85dvh, 960px)'}}/>
  <p className="muted text-xs">Прогресс игры хранится отдельно от уроков в этом браузере. Экспорт учебного прогресса в настройках не включает сохранение игры.</p>
 </section>;
}
