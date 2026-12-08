export type Role = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type EnrollStatus = "ACTIVE" | "COMPLETED" | "DROPPED";

export interface User {
  id: string;
  email: string;
  password: string; // demo only
  name: string;
  role: Role;
  skills: string[];
  goalSkills: string[];
  createdAt: string;
}

export interface QuizItem {
  q: string;
  options: string[];
  answerIndex: number;
}

export interface Quiz {
  title: string;
  items: QuizItem[];
  passPct: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  videoUrl?: string;
  contentMd: string;
  order: number;
  durationS: number;
  quiz?: Quiz;
}

export interface Course {
  id: string;
  title: string;
  subtitle?: string;
  desc: string;
  level: Level;
  skills: string[];
  tags: string[];
  thumbUrl: string;
  color: string;
  emoji: string;
  authorId: string;
  price: number;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  status: EnrollStatus;
  startedAt: string;
  completedAt?: string;
}

export interface Progress {
  id: string;
  enrollmentId: string;
  lessonId: string;
  completed: boolean;
  secondsWatched: number;
  updatedAt: string;
}

export interface Rating {
  id: string;
  userId: string;
  courseId: string;
  stars: number;
  comment?: string;
  createdAt: string;
}

export interface Interaction {
  id: string;
  userId: string;
  courseId: string;
  event: string; // view|wishlist|enroll|start_lesson|finish_lesson|rate|search
  meta?: Record<string, unknown>;
  ts: string;
}

export interface Wishlist {
  id: string;
  userId: string;
  courseId: string;
  createdAt: string;
}

export interface Session {
  token: string;
  userId: string;
  createdAt: string;
}

export interface DB {
  users: User[];
  courses: Course[];
  lessons: Lesson[];
  enrollments: Enrollment[];
  progress: Progress[];
  ratings: Rating[];
  interactions: Interaction[];
  wishlists: Wishlist[];
  sessions: Session[];
}
