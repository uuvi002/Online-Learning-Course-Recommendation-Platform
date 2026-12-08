"use client";

import Link from "next/link";
import { Star, Clock, Layers } from "lucide-react";

export interface CourseSummary {
  id: string;
  title: string;
  subtitle?: string;
  desc: string;
  level: string;
  skills: string[];
  tags: string[];
  color: string;
  emoji: string;
  price: number;
  rating: number;
  ratingCount: number;
  enrollments: number;
  lessons: number;
  durationS: number;
}

export function levelBadge(level: string) {
  const map: Record<string, string> = {
    BEGINNER: "bg-emerald-100 text-emerald-700",
    INTERMEDIATE: "bg-amber-100 text-amber-700",
    ADVANCED: "bg-rose-100 text-rose-700",
  };
  return map[level] || "bg-slate-100 text-slate-600";
}

export function fmtDuration(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

export default function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <Link
      href={`/course/${course.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div
        className="relative flex h-32 items-center justify-center"
        style={{ background: `linear-gradient(135deg, ${course.color}22, ${course.color}55)` }}
      >
        <span className="text-5xl drop-shadow-sm">{course.emoji}</span>
        <span className={`absolute left-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${levelBadge(course.level)}`}>
          {course.level.toLowerCase()}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-bold leading-snug group-hover:text-indigo-700">{course.title}</h3>
        {course.subtitle && <p className="mt-1 line-clamp-2 text-xs text-slate-500">{course.subtitle}</p>}

        <div className="mt-2 flex flex-wrap gap-1">
          {course.skills.slice(0, 3).map((s) => (
            <span key={s} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
              {s}
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Star size={13} className="fill-amber-400 text-amber-400" />
            <b className="text-slate-700">{course.rating || "—"}</b>
            <span>({course.ratingCount})</span>
          </span>
          <span className="flex items-center gap-1">
            <Layers size={13} /> {course.lessons}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={13} /> {fmtDuration(course.durationS)}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm font-extrabold text-indigo-700">₹{course.price}</span>
          <span className="text-xs font-medium text-indigo-600 opacity-0 transition group-hover:opacity-100">View →</span>
        </div>
      </div>
    </Link>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-white">
      <div className="skeleton h-32" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-2/3" />
        <div className="skeleton mt-2 h-8 w-full" />
      </div>
    </div>
  );
}
