/** Data shapes. Same field names as v2 so v2 backups import unchanged. */

export type TaskKind = 'review' | 'lesson' | 'practice' | 'cards' | 'quiz' | 'project' | 'plan' | 'other';

export type Task = {
  t: string;
  m: number;
  done: boolean;
  /** Linked course id. */
  c?: string;
  /** Which list of the course the task consumes. */
  q?: 'aulas' | 'prat';
  /** Source prefix (v2). */
  p?: string;
  /** Lesson index fixed when the task was completed. */
  li?: number;
  kind?: TaskKind;
  /** Focus minutes logged with the timer. */
  minutes?: number;
};

export type Day = { f: string; tasks: Task[]; life: Record<string, boolean>; off?: boolean };

export type Week = {
  id: string;
  days: Day[];
  planned: boolean;
  focus?: string;
  review?: { win: string; block: string };
};

export type Lesson = { t: string; done: boolean; url?: string };

export type CourseStatus = 'ativo' | 'apoio' | 'recesso' | 'estacionado' | 'concluído';

export type Course = {
  id: string;
  name: string;
  plat: string;
  st: CourseStatus;
  o: number;
  aulas: Lesson[];
  prat: Lesson[];
  next?: string;
  pct?: number;
  /** Lessons came from content/ (links and guides apply by index). */
  source?: 'content';
};

export type Card = {
  id: string;
  con: string;
  top: string;
  pts: string[];
  due: string;
  ivl: number;
  ease: number;
  reps: number;
  hist: { d: string; r: number; a: string }[];
  created: string;
};

export type TaskView = { title: string; source: string; progress: string; lessonIndex: number | null; url?: string };
export type AssignedTask = Task & { view: TaskView };
export type AssignedDay = Omit<Day, 'tasks'> & { tasks: AssignedTask[] };
export type AssignedWeek = Omit<Week, 'days'> & { days: AssignedDay[] };

export type Settings = {
  uni: boolean;
  /** Custom default day (Configurações); falls back to DEFAULT_DAY. */
  defaults?: import('./schedule').Block[];
  notifications?: Record<string, boolean>;
};

export type Roadmap = { done: Record<string, boolean> };
