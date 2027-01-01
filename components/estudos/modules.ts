import type { Lesson } from '@/lib/types';

export function lessonParts(title: string) {
  const colon = title.indexOf(':');
  if (colon <= 0 || !title.slice(colon + 1).trim()) return { module: '', title };
  return { module: title.slice(0, colon).trim(), title: title.slice(colon + 1).trim() };
}

export function groupLessons(lessons: Lesson[]) {
  const groups = new Map<string, number[]>();
  lessons.forEach(({ t }, i) => {
    const name = lessonParts(t).module || 'Aulas';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(i);
  });
  return Array.from(groups);
}
