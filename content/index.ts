import type { Course, Task, TaskKind } from '@/lib/types';
import { SEED_COURSES } from '@/lib/week';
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

/** The plan's starter courses; courses with content get their lesson lists from it. */
export function seedCourses(): Course[] {
  return SEED_COURSES.map((c) => {
    const content = contentFor(c.id);
    if (!content) return { ...c, aulas: [], prat: [] };
    return {
      ...c,
      source: 'content' as const,
      aulas: content.lessons.map((l) => ({ t: l.title, done: false, url: l.url })),
      prat: content.lessons.filter((l) => l.practice).map((l) => ({ t: l.practice!.title, done: false, url: l.practice!.url })),
    };
  });
}

/** Content for a course only when its lessons came from the content (numbering matches). */
export function contentForCourse(course: Course | undefined): CourseContent | undefined {
  return course?.source === 'content' ? contentFor(course.id) : undefined;
}
