import React, { useMemo, useState } from 'react';
import { Plus, Target, Grid2x2, CircleDot, Sparkles, X, Check, Pencil } from 'lucide-react';
import { Modal } from '../../fdr/ui/components/Modal';
import { Button, EmptyState, Input, Label, Panel, SectionTabs, Select, Textarea, cx } from '../ui';
import {
  AREAS,
  AreaId,
  Goal,
  GrowthState,
  Quarter,
  SwotKey,
  areaOf,
  goalProgress,
  uid,
  useGrowth,
} from '../../growth/store';
import { todayISO } from '../../utils/dateUtils';

type Section = 'metas' | 'swot' | 'roda' | 'visao';
const QUARTERS: { id: Quarter; label: string }[] = [
  { id: 'T1', label: 'jan–mar' },
  { id: 'T2', label: 'abr–jun' },
  { id: 'T3', label: 'jul–set' },
  { id: 'T4', label: 'out–dez' },
];

export const GrowthView: React.FC = () => {
  const [section, setSection] = useState<Section>('metas');
  return (
    <div>
      <SectionTabs
        value={section}
        onChange={setSection}
        tabs={[
          { id: 'metas', label: 'Metas', icon: Target },
          { id: 'swot', label: 'Análise SWOT', icon: Grid2x2 },
          { id: 'roda', label: 'Roda da vida', icon: CircleDot },
          { id: 'visao', label: 'Visão e valores', icon: Sparkles },
        ]}
      />
      {section === 'metas' && <GoalsSection />}
      {section === 'swot' && <SwotSection />}
      {section === 'roda' && <WheelSection />}
      {section === 'visao' && <VisionSection />}
    </div>
  );
};

/* ───────────────────────── metas ───────────────────────── */

const GoalsSection: React.FC = () => {
  const { state, update } = useGrowth();
  const [editing, setEditing] = useState<Goal | null>(null);
  const [area, setArea] = useState<AreaId | 'todas'>('todas');

  const active = state.goals.filter((g) => g.status !== 'pausada');
  const avg = active.length ? Math.round(active.reduce((s, g) => s + goalProgress(g), 0) / active.length) : 0;
  const done = state.goals.filter((g) => goalProgress(g) === 100).length;

  const visible = state.goals
    .filter((g) => area === 'todas' || g.area === area)
    .sort((a, b) => a.quarter.localeCompare(b.quarter) || goalProgress(a) - goalProgress(b));
  const usedAreas = AREAS.filter((a) => state.goals.some((g) => g.area === a.id));

  const saveGoal = (g: Goal) =>
    update((s) => ({ ...s, goals: s.goals.some((x) => x.id === g.id) ? s.goals.map((x) => (x.id === g.id ? g : x)) : [g, ...s.goals] }));
  const patchGoal = (id: string, fn: (g: Goal) => Goal) => update((s) => ({ ...s, goals: s.goals.map((g) => (g.id === id ? fn(g) : g)) }));

  const newGoal = (): Goal => ({
    id: uid('meta'),
    title: '',
    area: area === 'todas' ? 'pessoal' : area,
    quarter: 'T1',
    results: [],
    status: 'ativa',
    createdAt: todayISO(),
  });

  return (
    <div className="space-y-6">
      {/* capa: página escura em cacau, com o ano gigante */}
      <section className="relative overflow-hidden bg-[#2a1215] text-[#ffe4ee] border-2 border-[#2a1215] shadow-[6px_6px_0_0_#ff2e88]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-4 -bottom-[0.18em] font-extrabold leading-[0.8] tracking-[-0.06em] text-[120px] sm:text-[220px] text-[#ffb3d1]/90"
        >
          2027
        </div>
        <div className="relative p-5 sm:p-7 max-w-[62%] sm:max-w-[58%]">
          <div className="zine-label text-[#ff2e88]">✦ metas do ano</div>
          <WordOfYear />
          <dl className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
            {[
              { n: state.goals.length, l: state.goals.length === 1 ? 'meta' : 'metas' },
              { n: `${avg}%`, l: 'de progresso' },
              { n: done, l: done === 1 ? 'concluída' : 'concluídas' },
            ].map((s) => (
              <div key={s.l}>
                <dt className="sr-only">{s.l}</dt>
                <dd className="font-extrabold tracking-[-0.04em] text-[38px] sm:text-[48px] leading-none tabular-nums text-[#d9f45a]">{s.n}</dd>
                <div className="font-display text-[17px] text-[#ffb3d1]">{s.l}</div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Chip active={area === 'todas'} onClick={() => setArea('todas')}>
            todas
          </Chip>
          {(usedAreas.length ? usedAreas : AREAS).map((a) => (
            <Chip key={a.id} active={area === a.id} onClick={() => setArea(a.id)} dot={a.color}>
              {a.label}
            </Chip>
          ))}
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setEditing(newGoal())}>
          Nova meta
        </Button>
      </div>

      {visible.length === 0 ? (
        <Panel>
          <EmptyState>
            {state.goals.length ? 'nenhuma meta nessa área ainda.' : 'escreve aqui o que 2027 vai ter. uma meta por área já é muito.'}
          </EmptyState>
        </Panel>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {visible.map((g, i) => (
            <GoalCard
              key={g.id}
              goal={g}
              tilt={i % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]'}
              onEdit={() => setEditing(g)}
              onToggleResult={(rid) =>
                patchGoal(g.id, (x) => ({ ...x, results: x.results.map((r) => (r.id === rid ? { ...r, done: !r.done } : r)) }))
              }
              onAddResult={(text) => patchGoal(g.id, (x) => ({ ...x, results: [...x.results, { id: uid('kr'), text, done: false }] }))}
            />
          ))}
        </div>
      )}

      {editing && (
        <GoalModal
          key={editing.id}
          goal={editing}
          isNew={!state.goals.some((g) => g.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(g) => {
            saveGoal(g);
            setEditing(null);
          }}
          onDelete={() => {
            if (!window.confirm(`Excluir a meta "${editing.title}"?`)) return;
            update((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== editing.id) }));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
};

const WordOfYear: React.FC = () => {
  const { state, update } = useGrowth();
  return (
    <label className="block mt-2">
      <span className="sr-only">Palavra do ano</span>
      <input
        value={state.word}
        onChange={(e) => update((s) => ({ ...s, word: e.target.value }))}
        placeholder="a palavra do ano…"
        className="w-full bg-transparent font-display text-[34px] sm:text-[52px] leading-none text-[#ffe4ee] placeholder:text-[#ffb3d1]/50 border-b-2 border-dashed border-[#ffb3d1]/40 focus:border-[#d9f45a] focus:outline-none pb-1"
      />
    </label>
  );
};

const Chip: React.FC<{ active: boolean; onClick: () => void; dot?: string; children: React.ReactNode }> = ({
  active,
  onClick,
  dot,
  children,
}) => (
  <button
    onClick={onClick}
    className={cx(
      'inline-flex items-center gap-1.5 h-8 px-3 rounded-full border-2 border-[#2a1215] text-[13px] lowercase transition-all',
      active ? 'bg-[#2a1215] text-[#ffb3d1] font-bold shadow-[2px_2px_0_0_#ff2e88]' : 'bg-white text-[#2a1215] hover:bg-[#ffb3d1]',
    )}
  >
    {dot && <span className="w-2.5 h-2.5 rounded-full border border-[#2a1215]" style={{ background: dot }} />}
    {children}
  </button>
);

const GoalCard: React.FC<{
  goal: Goal;
  tilt: string;
  onEdit: () => void;
  onToggleResult: (id: string) => void;
  onAddResult: (text: string) => void;
}> = ({ goal, tilt, onEdit, onToggleResult, onAddResult }) => {
  const [draft, setDraft] = useState('');
  const area = areaOf(goal.area);
  const progress = goalProgress(goal);
  const quarter = QUARTERS.find((q) => q.id === goal.quarter)!;

  return (
    <article
      className={cx(
        'relative bg-white border-2 border-[#2a1215] rounded-xl shadow-[5px_5px_0_0_#2a1215] p-5 transition-transform hover:rotate-0',
        tilt,
        goal.status === 'pausada' && 'opacity-60',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="sticker sticker--paper !shadow-none !text-[10px] !py-0.5">
            <span className="w-2 h-2 rounded-full" style={{ background: area.color }} />
            {area.label}
          </span>
          <span className="zine-label text-[#6b3a44]">
            {goal.quarter} · {quarter.label}
          </span>
          {goal.status === 'pausada' && <span className="zine-label text-[#6b3a44]">· pausada</span>}
        </div>
        <button onClick={onEdit} aria-label={`Editar meta ${goal.title}`} className="p-1.5 -m-1 rounded-full text-[#6b3a44] hover:bg-[#ffb3d1] hover:text-[#2a1215]">
          <Pencil className="w-4 h-4" />
        </button>
      </div>

      <h3 className="mt-3 text-[21px] font-extrabold tracking-tight leading-tight text-[#2a1215]">{goal.title}</h3>
      {goal.why && <p className="mt-1 font-display text-[18px] leading-snug text-[#6b3a44]">porque {goal.why}</p>}

      <div className="mt-4 flex items-center gap-3">
        <div className="flex-1 h-4 rounded-full border-2 border-[#2a1215] bg-[#ffe4ee] overflow-hidden">
          <div className={cx('h-full', progress === 100 ? 'bg-[#d9f45a]' : 'checker')} style={{ width: `${progress}%` }} />
        </div>
        <span className="font-extrabold text-[22px] tracking-tight tabular-nums text-[#c8102e] w-14 text-right">{progress}%</span>
      </div>

      {goal.results.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {goal.results.map((r) => (
            <li key={r.id}>
              <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                <input type="checkbox" checked={r.done} onChange={() => onToggleResult(r.id)} className="mt-0.5 w-4 h-4" />
                <span className={cx(r.done && 'line-through text-[#6b3a44]')}>{r.text}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          onAddResult(draft.trim());
          setDraft('');
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="+ resultado que prova que deu certo"
          aria-label={`Novo resultado para ${goal.title}`}
          className="flex-1 min-w-0 h-8 px-2 text-[13px] bg-transparent border-b-2 border-dashed border-[#e8a6be] focus:border-[#ff2e88] focus:outline-none"
        />
      </form>
    </article>
  );
};

const GoalModal: React.FC<{
  goal: Goal;
  isNew: boolean;
  onClose: () => void;
  onSave: (g: Goal) => void;
  onDelete: () => void;
}> = ({ goal, isNew, onClose, onSave, onDelete }) => {
  const [draft, setDraft] = useState(goal);
  const set = (patch: Partial<Goal>) => setDraft((d) => ({ ...d, ...patch }));

  return (
    <Modal aberto aoFechar={onClose} titulo={isNew ? 'Nova meta' : 'Meta'} larguraMaxima="max-w-lg">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.title.trim()) return;
          onSave({ ...draft, title: draft.title.trim(), why: draft.why?.trim() || undefined });
        }}
      >
        <div>
          <Label htmlFor="g-title">A meta</Label>
          <Input id="g-title" autoFocus value={draft.title} onChange={(e) => set({ title: e.target.value })} placeholder="Ex.: Fechar o 6º período com média acima de 8" />
        </div>
        <div>
          <Label htmlFor="g-why">Por quê (opcional)</Label>
          <Input id="g-why" value={draft.why || ''} onChange={(e) => set({ why: e.target.value })} placeholder="…quero chegar no estágio dos sonhos" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="g-area">Área</Label>
            <Select id="g-area" value={draft.area} onChange={(e) => set({ area: e.target.value as AreaId })}>
              {AREAS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="g-q">Até quando</Label>
            <Select id="g-q" value={draft.quarter} onChange={(e) => set({ quarter: e.target.value as Quarter })}>
              {QUARTERS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.id} ({q.label})
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="g-status">Situação</Label>
            <Select id="g-status" value={draft.status} onChange={(e) => set({ status: e.target.value as Goal['status'] })}>
              <option value="ativa">Ativa</option>
              <option value="concluida">Concluída</option>
              <option value="pausada">Pausada</option>
            </Select>
          </div>
          {draft.results.length === 0 && (
            <div>
              <Label htmlFor="g-prog">Progresso: {draft.manualProgress || 0}%</Label>
              <input
                id="g-prog"
                type="range"
                min={0}
                max={100}
                step={5}
                value={draft.manualProgress || 0}
                onChange={(e) => set({ manualProgress: Number(e.target.value) })}
                className="w-full accent-[#ff2e88] mt-2"
              />
            </div>
          )}
        </div>
        {draft.results.length > 0 && (
          <div>
            <Label>Resultados</Label>
            <ul className="space-y-1.5">
              {draft.results.map((r) => (
                <li key={r.id} className="flex items-center gap-2">
                  <Input
                    value={r.text}
                    onChange={(e) => set({ results: draft.results.map((x) => (x.id === r.id ? { ...x, text: e.target.value } : x)) })}
                    aria-label="Resultado"
                  />
                  <button
                    type="button"
                    onClick={() => set({ results: draft.results.filter((x) => x.id !== r.id) })}
                    aria-label="Remover resultado"
                    className="p-2 rounded-full text-[#6b3a44] hover:bg-[#ffb3d1]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-xs text-[#6b3a44]">
          Dica: no cartão da meta, adicione resultados concretos (ex.: "nota ≥ 8 em Processo Civil"). O progresso passa a ser calculado por eles.
        </p>
        <div className={cx('flex items-center gap-2 pt-1', isNew ? 'justify-end' : 'justify-between')}>
          {!isNew && (
            <Button variant="danger" onClick={onDelete}>
              Excluir
            </Button>
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={!draft.title.trim()}>
              Salvar
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

/* ───────────────────────── swot ───────────────────────── */

const SWOT: { key: SwotKey; letter: string; title: string; hint: string; box: string; text: string; input: string }[] = [
  {
    key: 'forcas',
    letter: 'F',
    title: 'forças',
    hint: 'o que eu faço bem, o que me diferencia',
    box: 'bg-[#d9f45a]',
    text: 'text-[#2a1215]',
    input: 'border-[#2a1215]/30 placeholder:text-[#2a1215]/50',
  },
  {
    key: 'fraquezas',
    letter: 'F',
    title: 'fraquezas',
    hint: 'o que me atrasa, o que eu evito',
    box: 'bg-[#ffb3d1]',
    text: 'text-[#2a1215]',
    input: 'border-[#2a1215]/30 placeholder:text-[#2a1215]/50',
  },
  {
    key: 'oportunidades',
    letter: 'O',
    title: 'oportunidades',
    hint: 'portas abertas lá fora: pessoas, editais, estágios',
    box: 'bg-[#ff2e88]',
    text: 'text-[#2a1215]',
    input: 'border-[#2a1215]/30 placeholder:text-[#2a1215]/60',
  },
  {
    key: 'ameacas',
    letter: 'A',
    title: 'ameaças',
    hint: 'o que pode atrapalhar e não depende de mim',
    box: 'bg-[#2a1215]',
    text: 'text-[#ffe4ee]',
    input: 'border-[#ffb3d1]/40 placeholder:text-[#ffb3d1]/60 text-[#ffe4ee]',
  },
];

const SwotSection: React.FC = () => {
  const { state, update } = useGrowth();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="zine-label text-[#6b3a44]">análise fofa · versão 2027</div>
          <p className="font-display text-[26px] leading-tight">onde eu tô, pra decidir pra onde eu vou.</p>
        </div>
        <span className="sticker rotate-2">dentro ↔ fora</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        {SWOT.map((q, i) => (
          <SwotBox key={q.key} quad={q} tilt={i % 3 === 0 ? '-rotate-[0.5deg]' : 'rotate-[0.5deg]'} />
        ))}
      </div>

      <Panel title="E agora? O que eu faço com isso">
        <p className="text-sm text-[#6b3a44] mb-3">
          Cruze os quadrantes: use uma força para agarrar uma oportunidade, corrija uma fraqueza que deixa você exposta a uma ameaça. Cada ideia boa daqui pode virar meta.
        </p>
        <Textarea
          rows={5}
          value={state.swot.actions}
          onChange={(e) => update((s) => ({ ...s, swot: { ...s.swot, actions: e.target.value } }))}
          placeholder="• minha oratória (força) + seleção de monitoria (oportunidade) → me inscrever em março"
        />
      </Panel>
    </div>
  );
};

const SwotBox: React.FC<{ quad: (typeof SWOT)[number]; tilt: string }> = ({ quad, tilt }) => {
  const { state, update } = useGrowth();
  const [draft, setDraft] = useState('');
  const items = state.swot[quad.key];
  const setItems = (fn: (list: GrowthState['swot'][SwotKey]) => GrowthState['swot'][SwotKey]) =>
    update((s) => ({ ...s, swot: { ...s.swot, [quad.key]: fn(s.swot[quad.key]) } }));

  return (
    <section className={cx('relative overflow-hidden border-2 border-[#2a1215] rounded-xl shadow-[5px_5px_0_0_#2a1215] p-5 min-h-[240px]', quad.box, quad.text, tilt)}>
      <div aria-hidden="true" className="pointer-events-none select-none absolute right-3 -top-4 font-extrabold text-[120px] leading-none tracking-tighter opacity-20">
        {quad.letter}
      </div>
      <h3 className="relative text-[24px] font-extrabold tracking-tight">{quad.title}</h3>
      <p className="relative font-display text-[16px] opacity-80">{quad.hint}</p>
      <ul className="relative mt-3 space-y-1.5">
        {items.map((it) => (
          <li key={it.id} className="group flex items-start gap-2 text-[15px] leading-snug">
            <span aria-hidden="true">✦</span>
            <span className="flex-1">{it.text}</span>
            <button
              onClick={() => setItems((l) => l.filter((x) => x.id !== it.id))}
              aria-label={`Remover ${it.text}`}
              className="opacity-50 hover:opacity-100 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="relative mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          setItems((l) => [...l, { id: uid('sw'), text: draft.trim() }]);
          setDraft('');
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="+ adicionar"
          aria-label={`Adicionar em ${quad.title}`}
          className={cx('w-full h-8 bg-transparent border-b-2 border-dashed text-[14px] focus:outline-none', quad.input)}
        />
      </form>
    </section>
  );
};

/* ───────────────────────── roda da vida ───────────────────────── */

const WheelSection: React.FC = () => {
  const { state, update } = useGrowth();
  const last = state.wheel[state.wheel.length - 1];
  const previous = state.wheel[state.wheel.length - 2];
  const [scores, setScores] = useState<Record<AreaId, number>>(
    () => last?.scores || (Object.fromEntries(AREAS.map((a) => [a.id, 5])) as Record<AreaId, number>),
  );
  const today = todayISO();
  const changed = !last || AREAS.some((a) => last.scores[a.id] !== scores[a.id]);

  const saveSnapshot = () =>
    update((s) => ({
      ...s,
      // Um retrato por dia: salvar de novo no mesmo dia substitui
      wheel: [...s.wheel.filter((w) => w.date !== today), { date: today, scores }].sort((a, b) => a.date.localeCompare(b.date)),
    }));

  const lowest = [...AREAS].sort((a, b) => scores[a.id] - scores[b.id]).slice(0, 2);

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
      <Panel title="Como está cada área hoje" meta="de 1 a 10">
        <div className="flex justify-center py-2">
          <Radar scores={scores} target={state.wheelTarget} previous={previous && last ? last.scores : undefined} />
        </div>
        <div className="flex flex-wrap justify-center gap-4 mt-2 zine-label text-[#6b3a44]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#ff2e88] border-2 border-[#2a1215]" /> hoje
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-[#2a1215]" /> onde quero chegar
          </span>
          {last && (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#d9f45a] border border-[#2a1215]" /> último retrato
            </span>
          )}
        </div>
      </Panel>

      <div className="space-y-5">
        <Panel title="Notas">
          <ul className="space-y-3">
            {AREAS.map((a) => (
              <li key={a.id}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="flex items-center gap-2 lowercase font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full border border-[#2a1215]" style={{ background: a.color }} />
                    {a.label}
                  </span>
                  <span className="font-extrabold tabular-nums text-[#c8102e]">
                    {scores[a.id]}
                    <span className="text-[#6b3a44] font-mono text-[11px] font-medium">
                      {' '}
                      / meta{' '}
                      <select
                        aria-label={`Onde quero chegar em ${a.label}`}
                        value={state.wheelTarget[a.id] || ''}
                        onChange={(e) =>
                          update((s) => ({ ...s, wheelTarget: { ...s.wheelTarget, [a.id]: Number(e.target.value) || undefined } }))
                        }
                        className="bg-transparent font-mono text-[11px] text-[#2a1215] focus:outline-none"
                      >
                        <option value="">—</option>
                        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </span>
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={scores[a.id]}
                  onChange={(e) => setScores((s) => ({ ...s, [a.id]: Number(e.target.value) }))}
                  aria-label={`Nota para ${a.label}`}
                  className="w-full accent-[#ff2e88]"
                />
              </li>
            ))}
          </ul>
          <Button variant="primary" className="w-full mt-4" icon={Check} disabled={!changed} onClick={saveSnapshot}>
            {changed ? 'Salvar retrato de hoje' : 'Retrato salvo'}
          </Button>
          {state.wheel.length > 0 && (
            <p className="mt-2 text-xs text-[#6b3a44] text-center">
              {state.wheel.length} {state.wheel.length === 1 ? 'retrato' : 'retratos'} · último em{' '}
              {new Date(`${last.date}T12:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}
            </p>
          )}
        </Panel>

        <div className="relative bg-[#fff8f0] border-2 border-[#2a1215] shadow-[5px_5px_0_0_#ff2e88] p-5 -rotate-1">
          <span aria-hidden="true" className="tape -top-3 left-6 rotate-[-4deg]" />
          <p className="font-hand text-[24px] leading-tight">
            atenção pra {lowest.map((a) => a.label).join(' e ')} ✦
          </p>
          <p className="text-sm text-[#6b3a44] mt-1">São as notas mais baixas agora. Que tal uma meta pequena para cada uma?</p>
        </div>
      </div>
    </div>
  );
};

const Radar: React.FC<{
  scores: Record<AreaId, number>;
  target: Partial<Record<AreaId, number>>;
  previous?: Record<AreaId, number>;
}> = ({ scores, target, previous }) => {
  const size = 320;
  const c = size / 2;
  const r = 118;
  const n = AREAS.length;
  const point = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(a) * r * (v / 10), c + Math.sin(a) * r * (v / 10)] as const;
  };
  const poly = (vals: number[]) => vals.map((v, i) => point(i, v).join(',')).join(' ');
  const hasTarget = AREAS.some((a) => target[a.id]);

  return (
    <svg viewBox={`-110 -14 ${size + 220} ${size + 28}`} className="w-full max-w-[520px]" role="img" aria-label="Roda da vida">
      {[2, 4, 6, 8, 10].map((ring) => (
        <polygon key={ring} points={poly(AREAS.map(() => ring))} fill={ring === 10 ? '#fff8f0' : 'none'} stroke="#e8a6be" strokeWidth={ring === 10 ? 2 : 1} />
      ))}
      {AREAS.map((_, i) => {
        const [x, y] = point(i, 10);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#e8a6be" strokeWidth={1} />;
      })}
      {previous && <polygon points={poly(AREAS.map((a) => previous[a.id]))} fill="#d9f45a" fillOpacity={0.45} stroke="#2a1215" strokeWidth={1} />}
      {hasTarget && (
        <polygon
          points={poly(AREAS.map((a) => target[a.id] || scores[a.id]))}
          fill="none"
          stroke="#2a1215"
          strokeWidth={2}
          strokeDasharray="5 4"
        />
      )}
      <polygon points={poly(AREAS.map((a) => scores[a.id]))} fill="#ff2e88" fillOpacity={0.75} stroke="#2a1215" strokeWidth={2.5} strokeLinejoin="round" />
      {AREAS.map((a, i) => {
        const [x, y] = point(i, scores[a.id]);
        return <circle key={a.id} cx={x} cy={y} r={4} fill="#2a1215" />;
      })}
      {AREAS.map((a, i) => {
        const [x, y] = point(i, 12.3);
        return (
          <text
            key={a.id}
            x={x}
            y={y}
            textAnchor={Math.abs(x - c) < 8 ? 'middle' : x > c ? 'start' : 'end'}
            dominantBaseline="middle"
            fontFamily="DM Mono, monospace"
            fontSize={9.5}
            letterSpacing={0.6}
            fill="#2a1215"
          >
            {a.label.toUpperCase()}
          </text>
        );
      })}
    </svg>
  );
};

/* ───────────────────────── visão e valores ───────────────────────── */

const VALUE_IDEAS = ['fé', 'família', 'excelência', 'liberdade', 'lealdade', 'coragem', 'disciplina', 'alegria', 'justiça', 'autenticidade'];

const VisionSection: React.FC = () => {
  const { state, update } = useGrowth();
  const [value, setValue] = useState('');
  const addValue = (v: string) => {
    const clean = v.trim().toLowerCase();
    if (!clean || state.values.includes(clean) || state.values.length >= 5) return;
    update((s) => ({ ...s, values: [...s.values, clean] }));
  };
  const suggestions = useMemo(() => VALUE_IDEAS.filter((v) => !state.values.includes(v)).slice(0, 6), [state.values]);
  const ssc = state.stopStartContinue;

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-5">
        <section className="bg-[#ff2e88] border-2 border-[#2a1215] rounded-xl shadow-[5px_5px_0_0_#2a1215] p-5">
          <div className="zine-label">✦ palavra do ano</div>
          <input
            value={state.word}
            onChange={(e) => update((s) => ({ ...s, word: e.target.value }))}
            placeholder="ex.: coragem"
            aria-label="Palavra do ano"
            className="mt-2 w-full bg-transparent font-extrabold tracking-[-0.04em] text-[48px] sm:text-[64px] leading-none placeholder:text-[#2a1215]/35 focus:outline-none"
          />
          <p className="font-display text-[18px] mt-2">uma palavra pra lembrar quando a semana apertar.</p>
        </section>

        <Panel title="Meus 5 valores" meta={`${state.values.length}/5`}>
          <div className="flex flex-wrap gap-2 min-h-[36px]">
            {state.values.map((v, i) => (
              <span key={v} className={cx('sticker sticker--tint !text-[12px]', i % 2 ? 'rotate-2' : '-rotate-2')}>
                {v}
                <button onClick={() => update((s) => ({ ...s, values: s.values.filter((x) => x !== v) }))} aria-label={`Remover ${v}`}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {state.values.length === 0 && <span className="text-sm text-[#6b3a44]">O que não é negociável pra você?</span>}
          </div>
          {state.values.length < 5 && (
            <>
              <form
                className="mt-4 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  addValue(value);
                  setValue('');
                }}
              >
                <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Escreva um valor" aria-label="Novo valor" />
                <Button type="submit" icon={Plus}>
                  Pôr
                </Button>
              </form>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {suggestions.map((v) => (
                  <button
                    key={v}
                    onClick={() => addValue(v)}
                    className="h-7 px-2.5 rounded-full border-2 border-dashed border-[#e8a6be] text-[12px] text-[#6b3a44] hover:border-[#2a1215] hover:text-[#2a1215]"
                  >
                    + {v}
                  </button>
                ))}
              </div>
            </>
          )}
        </Panel>
      </div>

      <section>
        <div className="flex items-end justify-between mb-3">
          <h2 className="text-[22px] font-extrabold tracking-tight lowercase">parar · começar · continuar</h2>
          <span className="zine-label text-[#6b3a44]">pra 2027</span>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {(
            [
              { k: 'parar', label: 'parar', hint: 'o que sai da minha vida', box: 'bg-[#2a1215] text-[#ffe4ee]', ph: 'placeholder:text-[#ffb3d1]/50' },
              { k: 'comecar', label: 'começar', hint: 'o que eu vou testar', box: 'bg-[#d9f45a] text-[#2a1215]', ph: 'placeholder:text-[#2a1215]/40' },
              { k: 'continuar', label: 'continuar', hint: 'o que já funciona', box: 'bg-[#ffb3d1] text-[#2a1215]', ph: 'placeholder:text-[#2a1215]/40' },
            ] as const
          ).map((col, i) => (
            <section
              key={col.k}
              className={cx('border-2 border-[#2a1215] rounded-xl shadow-[5px_5px_0_0_#2a1215] p-5', col.box, i === 1 ? 'rotate-[0.6deg]' : '-rotate-[0.4deg]')}
            >
              <h3 className="text-[26px] font-extrabold tracking-tight">{col.label}</h3>
              <p className="font-display text-[16px] opacity-80 mb-2">{col.hint}</p>
              <textarea
                rows={6}
                value={ssc[col.k]}
                onChange={(e) => update((s) => ({ ...s, stopStartContinue: { ...s.stopStartContinue, [col.k]: e.target.value } }))}
                placeholder="um por linha…"
                aria-label={col.label}
                className={cx('w-full bg-transparent text-[15px] leading-relaxed resize-y focus:outline-none', col.ph)}
              />
            </section>
          ))}
        </div>
      </section>

      <section className="relative max-w-3xl mx-auto bg-[#fff8f0] border-2 border-[#2a1215] shadow-[8px_8px_0_0_#ff2e88] p-6 sm:p-8 rotate-[0.4deg]">
        <span aria-hidden="true" className="tape -top-3 left-1/2 -ml-[42px] -rotate-3" />
        <div className="zine-label text-[#6b3a44]">carta pra bruna de dezembro de 2027</div>
        <textarea
          rows={10}
          value={state.letter}
          onChange={(e) => update((s) => ({ ...s, letter: e.target.value }))}
          placeholder="oi, bru do futuro…"
          aria-label="Carta para mim em dezembro de 2027"
          className="mt-3 w-full bg-[linear-gradient(transparent_31px,#e8a6be_32px)] bg-[length:100%_32px] font-hand text-[24px] leading-[32px] text-[#2a1215] placeholder:text-[#6b3a44]/50 resize-y focus:outline-none"
        />
        <p className="mt-2 text-xs text-[#6b3a44]">Releia na última Revisão semanal do ano.</p>
      </section>
    </div>
  );
};
