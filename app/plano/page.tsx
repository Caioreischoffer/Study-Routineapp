'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Pill } from '@/components/ui/Pill';
import { Section } from '@/components/ui/Section';
import { currentPhase, goalKey, PARKED, PHASES, SKILLS } from '@/content/roadmap';
import { useAppData } from '@/lib/app-data';
import { baseDay, isNewRoutine } from '@/lib/routine2027';
import { DEFAULT_DAY } from '@/lib/schedule';
import { exportBackup, parseBackup, restoreBackup } from '@/lib/store/backup';

const VIEWS = ['Roteiro', 'Configurações', 'Backup', 'Skills'] as const;
type View = (typeof VIEWS)[number];

export default function PlanoPage() {
  const [view, setView] = useState<View>('Roteiro');
  return (
    <div className="grid gap-4">
      <header>
        <p className="text-sm font-semibold text-pri-tx">Metas</p>
        <h1 className="text-[28px] font-bold md:text-[34px]">Estágio ou vaga júnior com IA</h1>
        <p className="text-ink2">Como engenheiro de IA ou Forward Deployed Engineer.</p>
      </header>
      <div role="group" aria-label="Seção do plano" className="flex max-w-full gap-1 overflow-x-auto rounded-lg border border-ln bg-sf2 p-1">
        {VIEWS.map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`min-h-11 shrink-0 rounded-md px-3 font-semibold ${view === v ? 'bg-sf text-pri' : 'text-ink2'}`}>{v}</button>
        ))}
      </div>
      {view === 'Roteiro' && <Roteiro />}
      {view === 'Configurações' && <><Times2027 /><Config /></>}
      {view === 'Backup' && <Backup />}
      {view === 'Skills' && <Skills />}
    </div>
  );
}

function Roteiro() {
  const d = useAppData();
  const cur = currentPhase(d.today);
  return (
    <>
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PHASES.map((p, i) => {
          const done = p.goals.filter((_, g) => d.roadmap.done[goalKey(i, g)]).length;
          return (
            <Section key={p.title} title={p.title} className={i === cur ? 'border-pri shadow-[0_0_0_1px_var(--pri)]' : ''}
              aside={i === cur ? <Pill tone="pr">Agora</Pill> : i < cur ? <Pill tone="ok">Feito</Pill> : <Pill>Depois</Pill>}>
              <p className="px-4 pt-3 text-sm text-ink3">{p.when} · {done}/{p.goals.length}</p>
              <ul className="p-2">
                {p.goals.map((g, gi) => {
                  const k = goalKey(i, gi);
                  return (
                    <li key={k}>
                      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md px-2 py-2 hover:bg-sf2">
                        <Checkbox checked={!!d.roadmap.done[k]} onChange={(e) => d.saveRoadmap({ done: { ...d.roadmap.done, [k]: e.target.checked } })} aria-label={g} />
                        <span className={d.roadmap.done[k] ? 'text-ink3 line-through' : ''}>{g}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </Section>
          );
        })}
      </div>
      <Section title="Estacionadas até o primeiro cliente pago">
        <div className="flex flex-wrap gap-2 p-4">{PARKED.map((x) => <Pill key={x}>{x}</Pill>)}</div>
      </Section>
    </>
  );
}

const DEFAULT_LABELS: Record<string, string> = {
  wake: 'Acordar', mob_am: 'Mobilidade da manhã', breakfast: 'Café da manhã', study: 'Estudo', snack_am: 'Lanche da manhã', lunch: 'Almoço',
  training: 'Treino', dinner: 'Jantar', snack_pm: 'Lanche da noite', winddown: 'Lista de amanhã', mob_pm: 'Mobilidade da noite', sleep: 'Dormir',
};

const T27: Record<string, string> = {
  wake: 'Acordar', mob_am: 'Alongamento', meditation: 'Meditação', breakfast: 'Café da manhã', study: 'Estudo: 1ª sessão', study2: 'Estudo: 2ª sessão', lunch: 'Almoço',
  training: 'Academia', pickup: 'Buscar a namorada', light: 'Estudo leve', games: 'Tempo livre', dinner: 'Jantar', mob_pm: 'Alongamento da noite', journal: 'Diário', reading: 'Leitura', sleep: 'Dormir',
};

/** Usual times of the routine. */
function Times2027() {
  const d = useAppData();
  const [g, setG] = useState<'week' | 'weekend'>('week');
  const moved = d.settings.times?.[g];
  const save = (x?: Record<string, string>) => d.saveSettings({ ...d.settings, times: { ...d.settings.times, [g]: x } });
  return (
    <Section title="Horários da rotina" aside={moved && <Button variant="ghost" onClick={() => save(undefined)}>Restaurar</Button>}>
      <div className="grid gap-3 p-4">
        <div role="group" aria-label="Dias" className="flex gap-2">
          {(['week', 'weekend'] as const).map((x) => <Button key={x} aria-pressed={g === x} className={g === x ? 'border-pri text-pri' : ''} onClick={() => setG(x)}>{x === 'week' ? 'Segunda a sexta' : 'Fim de semana'}</Button>)}
        </div>
        <p className="text-ink2">O Muay Thai começa em 4 de janeiro. Na segunda e na sexta, o jantar fica depois do Muay Thai.</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {baseDay(new Date(2027, 0, g === 'week' ? 5 : 9), d.settings.times).filter((b) => b.key in T27).map((b) => (
            <label key={b.key} className="grid gap-1 text-sm font-semibold text-ink2">
              {T27[b.key]}
              <input type="time" aria-label={`${T27[b.key]} em 2027`} value={b.start} onChange={(e) => e.target.value && save({ ...moved, [b.key]: e.target.value })} className="min-h-11 rounded-lg border border-ln-in bg-sf px-3 text-base text-ink" />
            </label>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Config() {
  const d = useAppData();
  if (isNewRoutine(d.today)) return null;
  const blocks = d.settings.defaults ?? DEFAULT_DAY;
  const set = (key: string, start: string) => {
    if (!start) return;
    const next = blocks.map((b) => {
      if (b.key !== key) return b;
      const len = Number(b.end.slice(0, 2)) * 60 + Number(b.end.slice(3)) - (Number(b.start.slice(0, 2)) * 60 + Number(b.start.slice(3)));
      const m = Number(start.slice(0, 2)) * 60 + Number(start.slice(3)) + len;
      return { ...b, start, end: `${String(Math.min(24, Math.floor(m / 60))).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` };
    });
    d.saveSettings({ ...d.settings, defaults: next });
  };
  return (
    <Section title="Dia padrão (antigo)" aside={d.settings.defaults && <Button variant="ghost" onClick={() => d.saveSettings({ ...d.settings, defaults: undefined })}>Restaurar</Button>}>
      <div className="grid gap-3 p-4">
        <p className="text-ink2">Horários de todo dia. Para mudar só um dia, use “Mudar o dia” na Rotina. O lanche pré-treino acompanha o treino (45 min antes).</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {blocks.filter((b) => b.key in DEFAULT_LABELS).map((b) => (
            <label key={b.key} className="grid gap-1 text-sm font-semibold text-ink2">
              {DEFAULT_LABELS[b.key]}
              <input type="time" value={b.start} onChange={(e) => set(b.key, e.target.value)} className="min-h-11 rounded-lg border border-ln-in bg-sf px-3 text-base text-ink" />
            </label>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Backup() {
  const d = useAppData();
  const download = async () => {
    try {
      const data = await exportBackup(d.store);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
      a.download = `plano-2027-backup-${d.today}.json`;
      document.body.append(a);
      a.click();
      a.remove();
      d.toast(`Backup baixado: ${data.cards.length} cartões, ${data.courses.length} cursos, ${data.weeks.length} semanas.`);
    } catch (e) {
      d.toast(`Não consegui gerar o backup: ${e instanceof Error ? e.message : String(e)}`, true);
    }
  };
  const upload = async (f: File | undefined) => {
    if (!f) return;
    let data;
    try {
      data = parseBackup(JSON.parse(await f.text()));
    } catch (e) {
      d.toast(`Não consegui ler o arquivo: ${e instanceof Error ? e.message : String(e)}`, true);
      return;
    }
    const ok = await d.confirm({
      title: 'Restaurar este backup?',
      body: `O arquivo${data.exported ? ` de ${data.exported.slice(0, 10)}` : ''} tem ${data.cards.length} cartões, ${data.courses.length} cursos e ${data.weeks.length} semanas. Seus cartões, cursos e configurações atuais serão substituídos. Isso não pode ser desfeito.`,
      yes: 'Substituir',
    });
    if (!ok) return;
    try {
      await restoreBackup(d.store, data);
      await d.reload();
      d.toast(`Backup restaurado: ${data.cards.length} cartões, ${data.courses.length} cursos.`);
    } catch (e) {
      d.toast(`A restauração parou no meio: ${e instanceof Error ? e.message : String(e)}. Tente de novo com o mesmo arquivo.`, true);
    }
  };
  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <Section title="Exportar seus dados">
        <div className="grid gap-3 p-4">
          <p className="text-ink2">Baixa um arquivo com semanas, dias, cartões, cursos e configurações.</p>
          <Button variant="primary" className="w-fit" onClick={download}>Baixar backup</Button>
        </div>
      </Section>
      <Section title="Restaurar um backup">
        <div className="grid gap-3 p-4">
          <p className="text-ink2">Aceita backups deste app e do app antigo (v2). Substitui cartões, cursos e configurações.</p>
          <label className="relative inline-flex min-h-11 w-fit cursor-pointer items-center rounded-lg border border-ln px-4 font-semibold focus-within:outline-3 focus-within:outline-[var(--p300)]">
            Escolher arquivo…
            <input type="file" accept="application/json,.json" aria-label="Escolher arquivo de backup" className="absolute inset-0 cursor-pointer opacity-0"
              onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </div>
      </Section>
    </div>
  );
}

function Skills() {
  const d = useAppData();
  return (
    <div className="grid items-start gap-4 md:grid-cols-3">
      {SKILLS.map((s) => (
        <Section key={s.name} title={s.name}>
          <div className="grid gap-3 p-4">
            <p className="text-ink2">{s.desc}</p>
            <div className="flex items-center gap-2 rounded-lg border border-ln bg-sf2 p-1 pl-3">
              <code className="flex-1 text-[15px]">{s.example}</code>
              <Button onClick={() => navigator.clipboard.writeText(s.example).then(() => d.toast('Copiado.'), () => d.toast('Não consegui copiar. Selecione o texto e copie.', true))}>Copiar</Button>
            </div>
          </div>
        </Section>
      ))}
    </div>
  );
}
