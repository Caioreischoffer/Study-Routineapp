/** 5-day split starting 4 Jan 2027: push, legs, pull, lower, upper. Photos: free-exercise-db. */

export type Exercise = {
  id: string;
  name: string;
  /** Folder name in free-exercise-db; photos in public/exercicios/{img}-0|1.webp. */
  img: string;
  muscles: string;
  cues: string[];
  /** Timed holds log seconds instead of kilos. */
  timed?: boolean;
  /** Bodyweight: kilos are optional. */
  body?: boolean;
  /** Same job with other equipment. */
  alt: string[];
};

const E = (id: string, name: string, img: string, muscles: string, cues: string[], alt: string[] = [], x: Partial<Exercise> = {}): Exercise => ({ id, name, img, muscles, cues, alt, ...x });

const LIST: Exercise[] = [
  E('supino_maquina', 'Supino na máquina', 'Leverage_Chest_Press', 'Peito, ombro, tríceps', ['Pegadas na altura do meio do peito.', 'Ombros para trás e para baixo, costas no encosto.', 'Empurre sem travar os cotovelos; volte devagar.'], ['supino_halter', 'flexao']),
  E('supino_halter', 'Supino com halteres', 'Dumbbell_Bench_Press', 'Peito, ombro, tríceps', ['Pés firmes no chão.', 'Desça até os cotovelos ficarem na linha do banco.', 'Punhos retos, acima dos cotovelos.'], ['supino_maquina', 'flexao']),
  E('flexao', 'Flexão de braço', 'Pushups', 'Peito, ombro, tríceps', ['Corpo reto da cabeça aos calcanhares.', 'Cotovelos a uns 45° do corpo.', 'Difícil? Apoie as mãos num banco.'], ['supino_maquina', 'supino_halter'], { body: true }),
  E('supino_inclinado', 'Supino inclinado com halteres', 'Incline_Dumbbell_Press', 'Peito superior, ombro', ['Banco a uns 30°.', 'Desça controlando, sem bater os halteres em cima.', 'Mantenha as costas apoiadas.'], ['supino_inclinado_maquina']),
  E('supino_inclinado_maquina', 'Supino inclinado na máquina', 'Leverage_Incline_Chest_Press', 'Peito superior, ombro', ['Ajuste o banco para a pegada ficar no alto do peito.', 'Ombros longe das orelhas.', 'Volte devagar.'], ['supino_inclinado']),
  E('desenvolvimento', 'Desenvolvimento com halteres', 'Dumbbell_Shoulder_Press', 'Ombro, tríceps', ['Sentado, costas no encosto.', 'Suba sem arquear a lombar.', 'Desça até a altura das orelhas.'], ['desenvolvimento_maquina']),
  E('desenvolvimento_maquina', 'Desenvolvimento na máquina', 'Leverage_Shoulder_Press', 'Ombro, tríceps', ['Pegada na altura dos ombros.', 'Barriga firme, costas no encosto.', 'Não trave os cotovelos em cima.'], ['desenvolvimento']),
  E('elevacao_lateral', 'Elevação lateral', 'Side_Lateral_Raise', 'Lateral do ombro', ['Carga leve, sem balançar o corpo.', 'Suba até a altura do ombro.', 'Cotovelos um pouco dobrados.'], ['elevacao_lateral_cabo']),
  E('elevacao_lateral_cabo', 'Elevação lateral no cabo', 'Cable_Seated_Lateral_Raise', 'Lateral do ombro', ['Puxe com o cotovelo, não com a mão.', 'Pare na altura do ombro.', 'Volte devagar.'], ['elevacao_lateral']),
  E('triceps_corda', 'Tríceps na corda', 'Triceps_Pushdown_-_Rope_Attachment', 'Tríceps', ['Cotovelos colados ao corpo.', 'Só o antebraço se move.', 'Abra a corda no final.'], ['triceps_barra']),
  E('triceps_barra', 'Tríceps na barra', 'Triceps_Pushdown', 'Tríceps', ['Cotovelos parados ao lado do corpo.', 'Estique os braços até o fim.', 'Suba até uns 90°.'], ['triceps_corda']),
  E('puxada', 'Puxada na frente', 'Wide-Grip_Lat_Pulldown', 'Costas, bíceps', ['Puxe a barra até o alto do peito.', 'Pense em levar os cotovelos para baixo.', 'Não jogue o tronco para trás.'], ['puxada_triangulo']),
  E('puxada_triangulo', 'Puxada com triângulo', 'V-Bar_Pulldown', 'Costas, bíceps', ['Peito aberto.', 'Puxe até o alto do peito.', 'Estique os braços sem soltar os ombros.'], ['puxada']),
  E('remada_baixa', 'Remada baixa no cabo', 'Seated_Cable_Rows', 'Meio das costas, bíceps', ['Coluna reta, joelhos um pouco dobrados.', 'Puxe até a barriga e junte as escápulas.', 'Não balance o tronco.'], ['remada_maquina', 'remada_unilateral']),
  E('remada_maquina', 'Remada na máquina', 'Leverage_Iso_Row', 'Meio das costas, bíceps', ['Peito encostado no apoio.', 'Cotovelos para trás, perto do corpo.', 'Segure 1 segundo no final.'], ['remada_baixa', 'remada_unilateral']),
  E('remada_unilateral', 'Remada com halter, um braço', 'One-Arm_Dumbbell_Row', 'Costas, bíceps', ['Joelho e mão apoiados no banco.', 'Coluna reta, paralela ao chão.', 'Puxe o halter em direção ao quadril.'], ['remada_maquina', 'remada_baixa']),
  E('face_pull', 'Face pull', 'Face_Pull', 'Ombro posterior, costas', ['Corda na altura do rosto.', 'Puxe abrindo os cotovelos.', 'Carga leve, movimento controlado.'], ['crucifixo_inverso']),
  E('crucifixo_inverso', 'Crucifixo inverso no banco', 'Dumbbell_Lying_Rear_Lateral_Raise', 'Ombro posterior', ['Barriga apoiada no banco.', 'Abra os braços até a linha do ombro.', 'Use carga leve.'], ['face_pull']),
  E('rosca_direta', 'Rosca com halteres', 'Dumbbell_Bicep_Curl', 'Bíceps', ['Cotovelos parados ao lado do corpo.', 'Suba sem balançar.', 'Desça em 2 a 3 segundos.'], ['rosca_barra']),
  E('rosca_barra', 'Rosca direta com barra', 'Barbell_Curl', 'Bíceps', ['Mãos na largura dos ombros.', 'Barriga firme, sem balançar.', 'Desça devagar até esticar.'], ['rosca_direta']),
  E('rosca_martelo', 'Rosca martelo', 'Hammer_Curls', 'Bíceps, antebraço', ['Palmas viradas uma para a outra.', 'Cotovelos parados.', 'Sem impulso.'], ['rosca_direta']),
  E('leg_press', 'Leg press', 'Leg_Press', 'Coxa, glúteo', ['Pés na largura dos ombros.', 'Desça sem tirar o quadril do banco.', 'Não trave os joelhos em cima.'], ['agachamento_goblet']),
  E('agachamento_goblet', 'Agachamento com halter (goblet)', 'Goblet_Squat', 'Coxa, glúteo, core', ['Peso junto ao peito.', 'Joelhos na direção dos pés.', 'Desça até onde a coluna ficar reta.'], ['leg_press']),
  E('flexora_sentado', 'Cadeira flexora', 'Seated_Leg_Curl', 'Posterior de coxa', ['Joelho alinhado com o eixo da máquina.', 'Quadril colado no banco.', 'Volte devagar.'], ['flexora_deitado']),
  E('flexora_deitado', 'Mesa flexora', 'Lying_Leg_Curls', 'Posterior de coxa', ['Quadril encostado na mesa.', 'Puxe o calcanhar em direção ao glúteo.', 'Desça em 2 a 3 segundos.'], ['flexora_sentado']),
  E('extensora', 'Cadeira extensora', 'Leg_Extensions', 'Frente da coxa', ['Joelho alinhado com o eixo da máquina.', 'Estique sem dar tranco.', 'Dor no joelho? Pare e troque o exercício.'], ['leg_press']),
  E('panturrilha_pe', 'Panturrilha em pé', 'Standing_Calf_Raises', 'Panturrilha', ['Suba o máximo que conseguir.', 'Segure 1 segundo em cima.', 'Desça até alongar.'], ['panturrilha_sentado']),
  E('panturrilha_sentado', 'Panturrilha sentado', 'Seated_Calf_Raise', 'Panturrilha', ['Apoio logo acima dos joelhos.', 'Suba e segure 1 segundo.', 'Desça até alongar.'], ['panturrilha_pe']),
  E('prancha', 'Prancha', 'Plank', 'Abdômen, core', ['Cotovelos embaixo dos ombros.', 'Corpo em linha reta, glúteo firme.', 'Respire normalmente; pare se a lombar ceder.'], [], { timed: true }),
  E('stiff', 'Stiff com halteres', 'Stiff-Legged_Dumbbell_Deadlift', 'Posterior de coxa, glúteo', ['Coluna reta o tempo todo.', 'Leve o quadril para trás, joelhos um pouco dobrados.', 'Comece bem leve e peça para um instrutor olhar.'], ['flexora_deitado']),
  E('afundo', 'Afundo com halteres', 'Dumbbell_Lunges', 'Coxa, glúteo', ['Passo longo, tronco reto.', 'Desça o joelho de trás em direção ao chão.', 'As repetições são por perna.'], ['agachamento_goblet']),
  E('elevacao_quadril', 'Elevação de quadril com barra', 'Barbell_Hip_Thrust', 'Glúteo, posterior', ['Costas apoiadas no banco, barra com proteção.', 'Suba até o corpo ficar reto do ombro ao joelho.', 'Não arqueie a lombar.'], ['leg_press']),
];

export const EXERCISES: Record<string, Exercise> = Object.fromEntries(LIST.map((e) => [e.id, e]));

export type WorkoutItem = { ex: string; min: number; max: number; rest: number };
export type Workout = { id: string; title: string; focus: string; intensity: string; items: WorkoutItem[] };
const w = (ex: string, min: number, max: number, rest = 90): WorkoutItem => ({ ex, min, max, rest });

const PUSH: Workout = { id: 'push', title: 'Push', focus: 'Peito, ombro e tríceps', intensity: 'Moderada', items: [w('supino_maquina', 8, 12), w('supino_inclinado', 8, 12), w('desenvolvimento', 8, 12), w('elevacao_lateral', 12, 15, 60), w('triceps_corda', 10, 15, 60)] };
const PULL: Workout = { id: 'pull', title: 'Pull', focus: 'Costas e bíceps', intensity: 'Moderada', items: [w('puxada', 8, 12), w('remada_baixa', 8, 12), w('remada_unilateral', 8, 12), w('face_pull', 12, 15, 60), w('rosca_direta', 10, 15, 60)] };
const LEGS: Workout = { id: 'pernas', title: 'Pernas', focus: 'Coxa, posterior e panturrilha', intensity: 'Moderada', items: [w('leg_press', 8, 12, 120), w('flexora_deitado', 10, 15), w('extensora', 10, 15), w('panturrilha_pe', 12, 15, 60), w('prancha', 20, 40, 60)] };
const UPPER: Workout = { id: 'superior', title: 'Superior', focus: 'Peito, costas, ombro e braço, mais leve', intensity: 'Leve', items: [w('supino_halter', 10, 15), w('puxada_triangulo', 10, 15), w('remada_maquina', 10, 15), w('elevacao_lateral', 12, 15, 60), w('rosca_martelo', 10, 15, 60)] };
const LOWER: Workout = { id: 'inferior', title: 'Inferior', focus: 'Glúteo, posterior e coxa', intensity: 'Moderada', items: [w('agachamento_goblet', 8, 12, 120), w('stiff', 8, 12, 120), w('afundo', 8, 12), w('flexora_sentado', 10, 15), w('panturrilha_sentado', 12, 15, 60)] };

/** Monday first; no gym on the weekend. Legs stay on Tuesday and Thursday, away from Muay Thai (Monday and Friday). */
export const WORKOUT_WEEK: (Workout | null)[] = [PUSH, LEGS, PULL, LOWER, UPPER, null, null];

/** Two light weeks first (2 sets), then 3. */
export const setsFor = (date: string) => (date < '2027-01-18' ? 2 : 3);
