// Metas 2027 e desenvolvimento pessoal. Fica no localStorage com o prefixo que a nuvem
// já sincroniza (bruna_os_v3_), então vale entre aparelhos e funciona na demonstração.
import { useSyncExternalStore } from 'react';

const KEY = 'bruna_os_v3_growth';

export const AREAS = [
  { id: 'faculdade', label: 'faculdade', color: '#c8102e' },
  { id: 'liga', label: 'liga', color: '#ff2e88' },
  { id: 'carreira', label: 'carreira', color: '#2a1215' },
  { id: 'saude', label: 'saúde e corpo', color: '#7fa31a' },
  { id: 'financas', label: 'finanças', color: '#b5651d' },
  { id: 'fe', label: 'fé', color: '#8a0b20' },
  { id: 'relacoes', label: 'amigas e família', color: '#e0559b' },
  { id: 'pessoal', label: 'eu comigo', color: '#6b3a44' },
] as const;
export type AreaId = (typeof AREAS)[number]['id'];
export const areaOf = (id: AreaId) => AREAS.find((a) => a.id === id) || AREAS[AREAS.length - 1];

export type Quarter = 'T1' | 'T2' | 'T3' | 'T4';

export interface KeyResult {
  id: string;
  text: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  area: AreaId;
  why?: string;
  quarter: Quarter;
  results: KeyResult[];
  /** Usado só quando a meta não tem resultados para marcar */
  manualProgress?: number;
  status: 'ativa' | 'concluida' | 'pausada';
  createdAt: string;
}

export type SwotKey = 'forcas' | 'fraquezas' | 'oportunidades' | 'ameacas';
export interface SwotItem {
  id: string;
  text: string;
}

export interface WheelSnapshot {
  date: string;
  scores: Record<AreaId, number>;
}

export interface GrowthState {
  word: string;
  values: string[];
  goals: Goal[];
  swot: Record<SwotKey, SwotItem[]> & { actions: string };
  wheel: WheelSnapshot[];
  wheelTarget: Partial<Record<AreaId, number>>;
  stopStartContinue: { parar: string; comecar: string; continuar: string };
  letter: string;
}

const EMPTY: GrowthState = {
  word: '',
  values: [],
  goals: [],
  swot: { forcas: [], fraquezas: [], oportunidades: [], ameacas: [], actions: '' },
  wheel: [],
  wheelTarget: {},
  stopStartContinue: { parar: '', comecar: '', continuar: '' },
  letter: '',
};

let cache: GrowthState | null = null;
const listeners = new Set<() => void>();

function read(): GrowthState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: GrowthState) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // sem espaço ou modo privado: fica só na memória desta aba
  }
  listeners.forEach((l) => l());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  // Outra aba (ou a nuvem) mudou o valor
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      fn();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

export function useGrowth() {
  const state = useSyncExternalStore(subscribe, read, read);
  const update = (fn: (s: GrowthState) => GrowthState) => write(fn(read()));
  return { state, update };
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function goalProgress(g: Goal): number {
  if (g.status === 'concluida') return 100;
  if (g.results.length) return Math.round((g.results.filter((r) => r.done).length / g.results.length) * 100);
  return g.manualProgress || 0;
}
