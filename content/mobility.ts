/** Guided mobility routines (stretching only, not workouts) for the Treino tab. */

export type MobilityStep = {
  /** pt-BR name shown big in the player. */
  name: string;
  /** Hold/work time. For `side: 'each'` this is per side. */
  seconds: number;
  /** 'each': the player runs the left side, then the right side. */
  side?: 'each';
  /** Clip in public/movimentos (made by tools/movimentos). Shows the left side; the player mirrors it for the right. */
  video?: string;
  /** Playback speed, 1 by default. */
  rate?: number;
  /** 2–3 short cues: how to do it, what to feel, what to avoid. */
  cues: string[];
  /** A gentler option. */
  easier?: string;
};

export type MobilityRoutine = {
  id: 'am' | 'pm';
  title: string;
  /** Rest before each step, to get into position (the first one is "Prepare-se"). */
  rest: number;
  steps: MobilityStep[];
};

export const MORNING: MobilityRoutine = {
  id: 'am',
  title: 'Mobilidade da manhã',
  rest: 8,
  steps: [
    {
      name: 'Gato-camelo',
      video: 'gato-camelo',
      seconds: 60,
      cues: ['Em quatro apoios, arredonde as costas e depois afunde devagar.', 'Mexa uma vértebra de cada vez, junto com a respiração.', 'Sem forçar o pescoço: ele só acompanha a coluna.'],
    },
    {
      name: 'Rotação torácica em quatro apoios',
      video: 'rotacao-toracica',
      seconds: 45,
      side: 'each',
      cues: ['Mão na nuca, leve o cotovelo para o chão e depois para o teto.', 'Gire o meio das costas, não a lombar.', 'Quadril parado em cima dos joelhos.'],
      easier: 'Faça sentado numa cadeira, braços cruzados no peito.',
    },
    {
      name: 'Alongamento do flexor do quadril',
      video: 'flexor-quadril',
      seconds: 60,
      side: 'each',
      cues: ['Meio ajoelhado, aperte o glúteo da perna de trás.', 'Leve o quadril um pouco à frente: sinta a frente da coxa.', 'Não arqueie a lombar; costelas para baixo.'],
      easier: 'Coloque uma almofada sob o joelho ou segure numa cadeira.',
    },
    {
      name: 'Maior alongamento do mundo',
      video: 'maior-alongamento',
      seconds: 60,
      side: 'each',
      cues: ['Avanço longo, mão de dentro no chão, cotovelo desce perto do pé.', 'Depois gire o tronco e abra o braço para o teto.', 'Movimento lento; volte e repita.'],
      easier: 'Apoie o joelho de trás no chão e as mãos num degrau.',
    },
    {
      name: 'Quadril 90/90',
      video: 'quadril-90-90',
      seconds: 45,
      side: 'each',
      cues: ['Sentado, as duas pernas dobradas em 90°.', 'Tronco alto, incline à frente sobre a perna da frente.', 'Desconforto leve no quadril, nunca dor no joelho.'],
      easier: 'Apoie as mãos atrás do corpo e não incline.',
    },
    {
      name: 'Mobilidade de tornozelo (joelho na parede)',
      video: 'tornozelo-parede',
      seconds: 45,
      side: 'each',
      cues: ['Pé a um palmo da parede, leve o joelho até tocar nela.', 'Calcanhar sempre no chão.', 'Joelho segue a linha do segundo dedo, sem cair para dentro.'],
    },
    {
      name: 'Fio dental do posterior',
      video: 'fio-dental',
      seconds: 45,
      side: 'each',
      cues: ['Deitado, segure atrás da coxa com o joelho dobrado.', 'Estique e dobre o joelho devagar, sem pausar no fim.', 'Puxão leve atrás da coxa, sem formigar.'],
      easier: 'Use uma toalha em volta do pé.',
    },
    {
      name: 'Agachamento profundo com apoio',
      video: 'agachamento-apoio',
      seconds: 60,
      cues: ['Segure num batente ou móvel e desça até onde for confortável.', 'Calcanhares no chão, peito aberto.', 'Mude o peso de um lado para o outro devagar.'],
      easier: 'Sente num banco baixo e levante algumas vezes.',
    },
    {
      name: 'Deslizamento na parede',
      video: 'deslizamento-parede',
      seconds: 45,
      cues: ['Costas e braços na parede, como um "W".', 'Suba os braços até onde mantiver o contato.', 'Sem arquear a lombar nem subir os ombros.'],
      easier: 'Faça de frente para a parede, deslizando as mãos.',
    },
    {
      name: 'Ponte de glúteo',
      video: 'ponte-gluteo',
      seconds: 45,
      cues: ['Deitado, pés no chão, suba o quadril apertando o glúteo.', 'Segure 2 segundos em cima e desça devagar.', 'Sinta o glúteo, não a lombar.'],
    },
  ],
};

export const EVENING: MobilityRoutine = {
  id: 'pm',
  title: 'Mobilidade da noite',
  rest: 6,
  steps: [
    {
      name: 'Postura da criança',
      video: 'postura-crianca',
      seconds: 60,
      cues: ['Joelhos afastados, quadril para os calcanhares, braços à frente.', 'Respire fundo e sinta as costas abrirem.', 'Se o joelho incomodar, ponha uma almofada.'],
      easier: 'Apoie o peito numa almofada ou no sofá.',
    },
    {
      name: 'Gato-camelo lento',
      video: 'gato-camelo',
      rate: 0.65,
      seconds: 45,
      cues: ['Bem devagar, junto com a respiração.', 'Solte a tensão do dia na coluna.'],
    },
    {
      name: 'Alongamento do flexor do quadril',
      video: 'flexor-quadril',
      seconds: 45,
      side: 'each',
      cues: ['Meio ajoelhado, glúteo de trás apertado.', 'Sinta a frente da coxa e do quadril.', 'Lombar neutra, sem arquear.'],
      easier: 'Almofada sob o joelho ou mão numa cadeira.',
    },
    {
      name: 'Glúteo deitado (figura 4)',
      video: 'figura-4',
      seconds: 45,
      side: 'each',
      cues: ['Deitado, tornozelo cruzado sobre o joelho oposto.', 'Puxe a perna de baixo até sentir o glúteo.', 'Cabeça e ombros relaxados no chão.'],
      easier: 'Deixe o pé de baixo no chão e só empurre o joelho.',
    },
    {
      name: 'Posterior deitado com toalha',
      video: 'posterior-toalha',
      seconds: 45,
      side: 'each',
      cues: ['Toalha no pé, suba a perna esticada.', 'Alongamento médio atrás da coxa, sem dor.', 'A outra perna fica relaxada.'],
      easier: 'Dobre um pouco o joelho da perna que sobe.',
    },
    {
      name: 'Torção deitada',
      video: 'torcao-deitada',
      seconds: 45,
      side: 'each',
      cues: ['Deitado, leve os joelhos dobrados para um lado.', 'Ombros no chão, olhe para o lado oposto.', 'Deixe a gravidade fazer o trabalho.'],
    },
    {
      name: 'Peitoral na porta',
      video: 'peitoral-porta',
      seconds: 45,
      cues: ['Antebraços no batente, um passo à frente.', 'Sinta o peito e a frente do ombro.', 'Sem dor no ombro; diminua o passo se precisar.'],
    },
    {
      name: 'Respiração diafragmática',
      video: 'respiracao',
      seconds: 60,
      cues: ['Deitado, uma mão no peito e outra na barriga.', 'Inspire 4 s pelo nariz enchendo a barriga, solte em 6 s.', 'O peito quase não se mexe.'],
    },
  ],
};

export const ROUTINES = { am: MORNING, pm: EVENING } as const;

/** A step expanded into what the player runs: rest before it, then one phase per side. */
export type Phase =
  | { kind: 'rest'; seconds: number; next: MobilityStep; first: boolean }
  | { kind: 'work'; seconds: number; step: MobilityStep; stepIdx: number; side?: 'left' | 'right' };

export function phasesOf(r: MobilityRoutine): Phase[] {
  const out: Phase[] = [];
  r.steps.forEach((step, stepIdx) => {
    out.push({ kind: 'rest', seconds: r.rest, next: step, first: stepIdx === 0 });
    if (step.side === 'each') {
      out.push({ kind: 'work', seconds: step.seconds, step, stepIdx, side: 'left' });
      out.push({ kind: 'work', seconds: step.seconds, step, stepIdx, side: 'right' });
    } else out.push({ kind: 'work', seconds: step.seconds, step, stepIdx });
  });
  return out;
}

export const routineSeconds = (r: MobilityRoutine) => phasesOf(r).reduce((s, p) => s + p.seconds, 0);
