/**
 * Data schema for the Market Check Investing Academy (/learn/*).
 * Pure TypeScript with zero browser/DOM code so scripts/build.mjs and the
 * client enhancer share one single source of truth.
 */

export type Level = 'beginner' | 'intermediate' | 'advanced' | 'pro';

export const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  pro: 'Pro',
};

export type SourceKind = 'regulator' | 'institution' | 'guide' | 'research' | 'docs';

export type LearnSource = {
  id: string;
  title: string;
  publisher: string;
  url: string;
  kind: SourceKind;
  summary: string;
  /** Highlight on the Free External Guides shelf on /learn/sources/. */
  featured?: boolean;
};

export type RefTable = {
  caption?: string;
  headers: string[];
  rows: string[][];
};

export type Callout = {
  type: 'tip' | 'warning' | 'example' | 'rule';
  title: string;
  text: string;
};

export type LessonSection = {
  heading: string;
  body: string[];
  bullets?: string[];
  table?: RefTable;
  callout?: Callout;
};

export type ToolLink = {
  label: string;
  href: string;
  note: string;
};

export type Lesson = {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  keyTakeaways: string[];
  sections: LessonSection[];
  /** Live Market Check tools that let the reader practice this exact lesson. */
  practice?: ToolLink[];
  /** Source IDs from sources.ts supporting facts in this lesson. */
  sources: string[];
};

export type QuizQuestion = {
  q: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: string;
};

export type CourseQuiz = {
  slug: string;
  courseSlug?: string;
  title: string;
  level: Level;
  description: string;
  questions: QuizQuestion[];
};

export type Course = {
  slug: string;
  stage: number;
  title: string;
  shortTitle: string;
  level: Level;
  color: string;
  tagline: string;
  description: string;
  outcomes: string[];
  lessons: Lesson[];
};
