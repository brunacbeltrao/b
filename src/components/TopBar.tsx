import React from 'react';
import { Plus, Menu } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLongDate, greetingForNow } from '../utils/dateUtils';
import { SyncButton } from './SyncButton';
import { TAB_LABELS } from './Sidebar';

const SUBTITLES: Partial<Record<string, string>> = {
  fdr: '5º período noturno · Perfil 0807',
  lds: 'Grupo de estudos · Ciclo 2026.2',
  metas: 'desenvolvimento pessoal · ano novo, eu nova',
};

/** Id of the "add priority" field on the Hoje page */
export const QUICK_CAPTURE_ID = 'new-priority-input';

export const TopBar: React.FC = () => {
  const { currentTab, setCurrentTab, setIsMobileNavOpen } = useApp();

  const isHome = currentTab === 'cockpit';
  const title = isHome ? `${greetingForNow()}, bruna` : TAB_LABELS[currentTab];
  const subtitle = isHome ? formatLongDate() : SUBTITLES[currentTab] || 'bruna os · edição 2026';

  const openCapture = () => {
    if (!isHome) setCurrentTab('cockpit');
    // Wait for the page transition before focusing the field
    setTimeout(() => {
      const field = document.getElementById(QUICK_CAPTURE_ID) as HTMLInputElement | null;
      field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      field?.focus();
    }, isHome ? 0 : 300);
  };

  return (
    <header id="app-topbar" className="sticky top-0 z-20 bg-[#ffe4ee] border-b-2 border-[#2a1215]">
      <div className="px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto h-[72px] flex items-center gap-3">
          <button
            id="btn-mobile-menu-trigger"
            onClick={() => setIsMobileNavOpen(true)}
            aria-label="Abrir menu"
            className="lg:hidden p-2 -ml-2 rounded-full border-2 border-[#2a1215] bg-[#fff8f0] shadow-[2px_2px_0_0_#2a1215] text-[#2a1215]"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0 flex-1">
            {subtitle && <p className="zine-label text-[#6b3a44] truncate">{subtitle}</p>}
            <h1 className="font-display lowercase text-[28px] sm:text-[38px] leading-[1.05] text-[#2a1215] truncate">
              {title}
              {isHome && <span aria-hidden="true" className="twinkle not-italic text-[#ff2e88] ml-2 text-[0.7em] align-middle">✦</span>}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SyncButton />
            <button
              id="btn-quick-capture-top"
              onClick={openCapture}
              aria-label="Adicionar prioridade"
              className="flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#ff2e88] text-[#2a1215] border-2 border-[#2a1215] shadow-[3px_3px_0_0_#2a1215] hover:-translate-y-0.5 hover:shadow-[4px_5px_0_0_#2a1215] active:translate-y-0 active:shadow-[1px_1px_0_0_#2a1215] font-mono text-xs font-medium uppercase tracking-[0.1em] transition-all rotate-1"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">prioridade</span>
            </button>
          </div>
        </div>
      </div>
      <Ticker />
    </header>
  );
};

const TICKER = [
  'bruna os',
  'edição 2026',
  'foco, fé e fichamento',
  'fdr · perfil 0807',
  'liga de societário',
  'hidrata, menina',
  'um capítulo por dia',
  'o ano é nosso',
];

/** Faixa que corre embaixo do topo, como letreiro de revista y2k */
const Ticker: React.FC = () => {
  const row = (
    <span className="flex items-center">
      {TICKER.map((t) => (
        <span key={t} className="flex items-center">
          <span className="px-4">{t}</span>
          <span aria-hidden="true" className="text-[#d9f45a]">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div aria-hidden="true" className="overflow-hidden bg-[#2a1215] text-[#ffb3d1] zine-label h-7 flex items-center whitespace-nowrap">
      <div className="marquee-track">
        {row}
        {row}
      </div>
    </div>
  );
};
