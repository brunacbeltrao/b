import React from 'react';
import {
  Sun,
  CalendarDays,
  GraduationCap,
  Scale,
  BookOpen,
  Wallet,
  HeartPulse,
  Stethoscope,
  ListChecks,
  Briefcase,
  NotebookPen,
  FolderLock,
  Target,
  Gift,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavigationTab } from '../types';
import { BrandBIcon } from './BrandB';
import { todayISO } from '../utils/dateUtils';

interface NavItem {
  id: NavigationTab;
  label: string;
  icon: React.ElementType;
  count?: number;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

/** Labels shared with the top bar and the mobile tab bar */
export const TAB_LABELS: Record<NavigationTab, string> = {
  cockpit: 'Hoje',
  calendario: 'Agenda',
  fdr: 'Faculdade',
  lds: 'Liga de Societário',
  livros: 'Leituras',
  financeiro: 'Finanças',
  rotina: 'Rotina',
  saude: 'Saúde',
  revisao: 'Revisão semanal',
  carreira: 'Carreira',
  diario: 'Diário',
  documentos: 'Documentos',
  metas: 'Metas 2027',
  desejos: 'Wishlist',
};

export const Sidebar: React.FC = () => {
  const { currentTab, setCurrentTab, isMobileNavOpen, setIsMobileNavOpen, priorities, events } =
    useApp();

  const todayStr = todayISO();
  const todayEventsCount = events.filter((e) => e.date === todayStr).length;
  const pendingPrioritiesCount = priorities.filter((p) => !p.completed).length;

  const groups: NavGroup[] = [
    {
      items: [
        { id: 'cockpit', label: TAB_LABELS.cockpit, icon: Sun, count: pendingPrioritiesCount },
        { id: 'calendario', label: TAB_LABELS.calendario, icon: CalendarDays, count: todayEventsCount },
        { id: 'revisao', label: TAB_LABELS.revisao, icon: ListChecks },
        { id: 'metas', label: TAB_LABELS.metas, icon: Target },
      ],
    },
    {
      title: 'Estudos e carreira',
      items: [
        { id: 'fdr', label: TAB_LABELS.fdr, icon: GraduationCap },
        { id: 'lds', label: TAB_LABELS.lds, icon: Scale },
        { id: 'livros', label: TAB_LABELS.livros, icon: BookOpen },
        { id: 'carreira', label: TAB_LABELS.carreira, icon: Briefcase },
      ],
    },
    {
      title: 'Vida',
      items: [
        { id: 'financeiro', label: TAB_LABELS.financeiro, icon: Wallet },
        { id: 'desejos', label: TAB_LABELS.desejos, icon: Gift },
        { id: 'rotina', label: TAB_LABELS.rotina, icon: HeartPulse },
        { id: 'saude', label: TAB_LABELS.saude, icon: Stethoscope },
        { id: 'diario', label: TAB_LABELS.diario, icon: NotebookPen },
        { id: 'documentos', label: TAB_LABELS.documentos, icon: FolderLock },
      ],
    },
  ];

  const renderNav = (isMobile: boolean) => (
    <>
      {/* faixa de xadrez sangrando para fora, como recorte colado no topo */}
      <div aria-hidden="true" className="checker h-4 -mx-3 -mt-5 mb-5 border-b-2 border-[#2a1215]" />

      <div className="flex items-center justify-between px-2 pb-6">
        <div className="flex items-center gap-3">
          <BrandBIcon size="lg" />
          <div className="leading-none">
            <div className="text-[24px] font-extrabold tracking-tight text-[#ffe4ee]">bruna os</div>
            <div className="font-hand text-[19px] text-[#ffb3d1] -rotate-2 mt-1">edição 2026 ✦</div>
          </div>
        </div>
        {isMobile && (
          <button
            onClick={() => setIsMobileNavOpen(false)}
            aria-label="Fechar menu"
            className="p-2 -mr-2 rounded-full text-[#ffb3d1] hover:text-[#2a1215] hover:bg-[#d9f45a]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-6" aria-label="Seções">
        {groups.map((group, gi) => (
          <div key={gi}>
            {group.title && (
              <div className="px-2 pb-2 zine-label text-[#ff2e88] flex items-center gap-2">
                <span aria-hidden="true">✦</span>
                {group.title}
              </div>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = currentTab === item.id;
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      id={`${isMobile ? 'mobile-' : ''}nav-tab-${item.id}`}
                      onClick={() => {
                        setCurrentTab(item.id);
                        if (isMobile) setIsMobileNavOpen(false);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-[15px] lowercase text-left transition-all ${
                        active
                          ? 'bg-[#d9f45a] text-[#2a1215] font-bold border-2 border-[#2a1215] shadow-[3px_3px_0_0_#ff2e88] -rotate-1'
                          : 'text-[#ffe4ee] border-2 border-transparent hover:border-[#ff2e88] hover:text-[#ff2e88]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#2a1215]' : 'text-[#ffb3d1]'}`} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {!!item.count && (
                        <span
                          className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-mono font-medium flex items-center justify-center tabular-nums ${
                            active ? 'bg-[#2a1215] text-[#d9f45a]' : 'bg-[#ff2e88] text-[#2a1215]'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative mt-8 mx-1 rotate-1 bg-[#fff8f0] border-2 border-[#2a1215] shadow-[4px_4px_0_0_#ff2e88] p-3 flex items-center gap-2.5">
        <span aria-hidden="true" className="tape -top-3 left-1/2 -ml-[42px] -rotate-3" />
        <div className="w-9 h-9 rounded-full bg-[#ff2e88] border-2 border-[#2a1215] text-[#2a1215] flex items-center justify-center text-xs font-extrabold shrink-0">
          bb
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-sm font-bold text-[#2a1215] truncate lowercase">bruna beltrão</div>
          <div className="zine-label text-stone-500 truncate">fdr · ufpe</div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <aside
        id="sidebar-navigation"
        aria-label="Menu principal"
        className="hidden lg:flex w-64 h-[100dvh] sticky top-0 bg-[#2a1215] border-r-2 border-[#2a1215] flex-col px-3 py-5 shrink-0 overflow-y-auto"
      >
        {renderNav(false)}
      </aside>

      {isMobileNavOpen && (
        <div onClick={() => setIsMobileNavOpen(false)} className="fixed inset-0 bg-[#2a1215]/50 z-40 lg:hidden" />
      )}
      <aside
        id="sidebar-navigation-mobile"
        aria-label="Menu"
        aria-hidden={!isMobileNavOpen}
        className={`fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#2a1215] flex flex-col px-3 py-5 z-50 overflow-y-auto transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          isMobileNavOpen ? 'translate-x-0 shadow-[6px_0_0_0_#ff2e88]' : '-translate-x-full'
        }`}
      >
        {renderNav(true)}
      </aside>
    </>
  );
};
