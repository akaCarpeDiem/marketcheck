/**
 * Master index for the Market Check Investing Academy (/learn/*).
 * Aggregates all 8 courses (40 lessons), 8 course quizzes, 1 Capstone Exam,
 * and 37 curated authoritative sources.
 */
import type { Course, CourseQuiz, LearnSource, Lesson } from './types';
import { COURSE_1, COURSE_2, QUIZ_1, QUIZ_2 } from './courses-1-2';
import { COURSE_3, COURSE_4, QUIZ_3, QUIZ_4 } from './courses-3-4';
import { COURSE_5, COURSE_6, QUIZ_5, QUIZ_6 } from './courses-5-6';
import { CAPSTONE_EXAM, COURSE_7, COURSE_8, QUIZ_7, QUIZ_8 } from './courses-7-8';
import { LEARN_SOURCES, SOURCE_BY_ID, SOURCE_KIND_LABEL, resolveSources } from './sources';

export type {
  Callout,
  Course,
  CourseQuiz,
  LearnSource,
  Lesson,
  LessonSection,
  Level,
  QuizQuestion,
  RefTable,
  SourceKind,
  ToolLink,
} from './types';
export { LEVEL_LABEL } from './types';
export { LEARN_SOURCES, SOURCE_BY_ID, SOURCE_KIND_LABEL, resolveSources };

export const COURSES: Course[] = [
  COURSE_1,
  COURSE_2,
  COURSE_3,
  COURSE_4,
  COURSE_5,
  COURSE_6,
  COURSE_7,
  COURSE_8,
];

export const COURSE_QUIZZES: CourseQuiz[] = [
  QUIZ_1,
  QUIZ_2,
  QUIZ_3,
  QUIZ_4,
  QUIZ_5,
  QUIZ_6,
  QUIZ_7,
  QUIZ_8,
];

export { CAPSTONE_EXAM };

export const ALL_QUIZZES: CourseQuiz[] = [...COURSE_QUIZZES, CAPSTONE_EXAM];

export const TOTAL_COURSES = COURSES.length;
export const TOTAL_LESSONS = COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
export const TOTAL_MINUTES = COURSES.reduce(
  (sum, c) => sum + c.lessons.reduce((s, l) => s + l.minutes, 0),
  0,
);
export const TOTAL_QUESTIONS = ALL_QUIZZES.reduce((sum, q) => sum + q.questions.length, 0);

export function lessonKey(courseSlug: string, lessonSlug: string): string {
  return `${courseSlug}/${lessonSlug}`;
}

export function courseBySlug(slug: string): Course | undefined {
  return COURSES.find((c) => c.slug === slug);
}

export function lessonBySlug(
  courseSlug: string,
  lessonSlug: string,
): { course: Course; lesson: Lesson; index: number } | undefined {
  const course = courseBySlug(courseSlug);
  if (!course) return undefined;
  const index = course.lessons.findIndex((l) => l.slug === lessonSlug);
  if (index < 0) return undefined;
  return { course, lesson: course.lessons[index], index };
}

export function quizBySlug(slug: string): CourseQuiz | undefined {
  return ALL_QUIZZES.find((q) => q.slug === slug);
}

export function quizForCourse(courseSlug: string): CourseQuiz | undefined {
  return COURSE_QUIZZES.find((q) => q.courseSlug === courseSlug);
}

export interface SourceUsage {
  courseSlug: string;
  courseTitle: string;
  lessonSlug: string;
  lessonTitle: string;
  href: string;
}

/** Reverse index: every Academy lesson that cites a given source ID. */
export function usesForSource(sourceId: string): SourceUsage[] {
  const out: SourceUsage[] = [];
  for (const c of COURSES) {
    for (const l of c.lessons) {
      if (l.sources.includes(sourceId)) {
        out.push({
          courseSlug: c.slug,
          courseTitle: c.shortTitle,
          lessonSlug: l.slug,
          lessonTitle: l.title,
          href: `/learn/${c.slug}/${l.slug}/`,
        });
      }
    }
  }
  return out;
}

export function featuredFreeGuides(): LearnSource[] {
  return LEARN_SOURCES.filter((s) => s.featured);
}
