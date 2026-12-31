'use client';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import type { Block, DayEdits, DayVariant } from '@/lib/schedule';

const VARIANTS: { v: DayVariant; label: string; hint: string }[] = [
  { v: 'default', label: 'Dia padrão', hint: 'Os horários de sempre.' },
  { v: 'morning_training', label: 'Treino de manhã', hint: 'Treino cedo, estudo à tarde.' },
  { v: 'no_training', label: 'Sem treino', hint: 'Tira o treino e o lanche pré-treino.' },
  { v: 'free', label: 'Dia livre', hint: 'Sem bloco de estudo.' },
];

const EDITABLE: Record<string, string> = {
  wake: 'Acordar', mob_am: 'Mobilidade da manhã', breakfast: 'Café da manhã', study: 'Estudo', snack_am: 'Lanche da manhã',
  lunch: 'Almoço', training: 'Treino', dinner: 'Jantar', snack_pm: 'Lanche da noite', mob_pm: 'Mobilidade da noite', sleep: 'Dormir',
  meditation: 'Meditação', muay: 'Muay Thai', journal: 'Diário', reading: 'Leitura',
};

/** Change today only: pick a variant and/or move any main block. */
export function ChangeDaySheet({ open, onClose, variant, edits, blocks, onChange }: {
  open: boolean; onClose: () => void; variant: DayVariant; edits: DayEdits; blocks: Block[];
  onChange: (p: { variant?: DayVariant; edits?: DayEdits }) => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title="Mudar o dia">
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-semibold text-ink2">Tipo de dia (só hoje)</legend>
        {VARIANTS.map((x) => (
          <label key={x.v} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 ${variant === x.v ? 'border-pri bg-pri-bg' : 'border-ln'}`}>
            <input type="radio" name="variant" checked={variant === x.v} onChange={() => onChange({ variant: x.v })} className="size-5 accent-[var(--pri-btn)]" />
            <span><b className="block">{x.label}</b><span className="text-sm text-ink2">{x.hint}</span></span>
          </label>
        ))}
      </fieldset>
      <div className="grid gap-2">
        <p className="font-semibold text-ink2">Horários de hoje</p>
        <div className="grid grid-cols-2 gap-3">
          {blocks.filter((b) => b.key in EDITABLE).map((b) => (
            <label key={b.key} className="grid gap-1 text-sm font-semibold text-ink2">
              {EDITABLE[b.key]}
              <input
                type="time"
                value={b.start}
                onChange={(e) => e.target.value && onChange({ edits: { ...edits, [b.key]: { start: e.target.value } } })}
                className="min-h-11 rounded-lg border border-ln-in bg-sf px-3 text-base text-ink"
              />
            </label>
          ))}
        </div>
        {blocks.some((b) => b.anchor) && <p className="text-sm text-ink3">O lanche pré-treino acompanha o horário do treino.</p>}
      </div>
      <div className="flex justify-end"><Button variant="primary" onClick={onClose}>Fechar</Button></div>
    </Dialog>
  );
}
