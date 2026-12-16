import type { Task, TaskKind } from '@/lib/types';
import { cs50p } from './courses/cs50p';
import { TEMPLATES } from './guides/templates';
import type { CourseContent, Guide } from './types';

export type { CourseContent, Guide } from './types';

export const TASK_KINDS: TaskKind[] = ['review', 'lesson', 'practice', 'cards', 'quiz', 'project', 'plan', 'other'];

const COURSES: Record<string, CourseContent> = { cs50p };

export function contentFor(courseId: string): CourseContent | undefined {
  return COURSES[courseId];
}

/** Lesson-specific guide when the course content has one, otherwise the template for the task's kind. */
export function guideForTask(task: Task, course?: CourseContent, lessonIndex?: number | null): Guide {
  const lesson = course && lessonIndex != null ? course.lessons[lessonIndex] : undefined;
  if (lesson) {
    if (task.q === 'prat' && lesson.practice) return lesson.practice.guide;
    if (task.q === 'aulas') return lesson.guide;
  }
  return TEMPLATES[task.kind ?? 'other'];
}

/** Lesson link and title from content, for assignLessons. */
export function lessonLookup(courseId: string, index: number, list: 'aulas' | 'prat') {
  const l = contentFor(courseId)?.lessons[index];
  if (!l) return undefined;
  return list === 'prat' && l.practice ? { title: l.practice.title, url: l.practice.url } : { title: l.title, url: l.url };
}
