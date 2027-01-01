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
  /** Start times moved in Configurações for the 2027 routine, by group and block key. */
  times?: { week?: Record<string, string>; weekend?: Record<string, string> };
  /** Colours: see lib/theme. */
  theme?: string;
  /** Painting behind the home screen: see lib/inicio. */
  scene?: string;
  /** Reminder switches by block kind; missing = the default in lib/notify. */
  notifications?: Record<string, boolean>;
};

export type Roadmap = { done: Record<string, boolean> };

export type BookStatus = 'lendo' | 'pausado' | 'quero' | 'estante' | 'lido' | 'removido';
export type Book = { id: string; title: string; author: string; status: BookStatus; order: number; page?: number; pages?: number; /** `pages` came from another edition: show the percentage as approximate. */ approx?: boolean; /** Front cover photo (small data URL), taken in the app. */ cover?: string; note?: string; updated?: string };

/** One gym session: sets done per exercise. `kg` is seconds for timed exercises. */
export type LiftSet = { kg: number; reps: number };
export type LiftLog = { date: string; workout: string; sets: Record<string, LiftSet[]>; swaps?: Record<string, string> };

export type JournalEntry = { date: string; title: string; text: string };
