/** A short, concrete guide shown on a study card. */
export type Guide = {
  /** "O que fazer": steps, in order. */
  doThis: string[];
  /** "Preste atenção em": pitfalls. */
  watchOut: string[];
  /** "Exemplo": a worked example (notes, code, a sample card). */
  example: { title: string; body: string; code?: string };
};

export type LessonContent = {
  title: string;
  url: string;
  guide: Guide;
  practice?: { title: string; url: string; guide: Guide };
};

export type CourseContent = { id: string; lessons: LessonContent[] };
