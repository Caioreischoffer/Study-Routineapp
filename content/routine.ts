/** Weekly training (from v2), Monday first. Editable later in phase 2. */
export const TRAINING_WEEK: { title: string; intensity: string; kind: 'class' | 'gym' | 'rest' }[] = [
  { title: 'Kickboxing', intensity: 'Moderada', kind: 'class' },
  { title: 'Academia: Full Body A', intensity: 'Moderada a alta', kind: 'gym' },
  { title: 'Natação (aula)', intensity: 'Leve a moderada', kind: 'class' },
  { title: 'Kickboxing', intensity: 'Moderada', kind: 'class' },
  { title: 'Academia: Full Body B', intensity: 'Moderada a alta', kind: 'gym' },
  { title: 'Atividade leve: natação, basquete ou Full Body C', intensity: 'Leve', kind: 'class' },
  { title: 'Descanso e mobilidade', intensity: '', kind: 'rest' },
];

export const SLEEP_RULES = [
  'Acordar 06:30 todo dia; no fim de semana, até 07:30 no máximo.',
  'Deitar 15 minutos mais cedo a cada 3 ou 4 noites, até chegar ao horário de dormir.',
  'Não dormiu em uns 20 minutos? Saia da cama, leia com luz baixa e volte com sono.',
  'Café só até as 14:00.',
  'Sem relógio à vista na cama.',
  'Ainda leva mais de 30 min para dormir depois de 4 semanas? Procure um psicólogo de CBT-I.',
];
