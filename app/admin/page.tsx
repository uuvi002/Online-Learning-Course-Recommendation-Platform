"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert, Users, BookOpen, Star, Activity, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

interface Stats {
  totals: {
    users: number;
    courses: number;
    enrollments: number;
    completedCourses: number;
    interactions: number;
    ratings: number;
    lessonsCompleted: number;
    quizPassRate: number;
    avgRating: number;
  };
  perCourse: {
    id: string;
    title: string;
    emoji: string;
    enrollments: number;
    views: number;
    completionRate: number;
    rating: number;
    lessons: number;
    lessonCompletions: { start: number; finish: number; pct: number };
  }[];
}

export default function AdminPage() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    fetch("/api/stats", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) setError(d.error || "Forbidden");
        else setStats(d);
      });
  }, [token]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-6xl">🛡️</p>
        <h1 className="mt-4 text-2xl font-extrabold">Sign in to view analytics</h1>
        <Link href="/login" className="mt-6 inline-block rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700">
          Sign in
        </Link>
      </div>
    );
  }

  if (user.role !== "ADMIN" && user.role !== "INSTRUCTOR") {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <ShieldAlert size={48} className="mx-auto text-rose-500" />
        <h1 className="mt-4 text-2xl font-extrabold">Access restricted</h1>
        <p className="mt-2 text-slate-500">This dashboard is only for admins and instructors.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-slate-500">{error}</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="skeleton h-40 w-full" />
      </div>
    );
  }

  const t = stats.totals;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">Analytics dashboard</h1>
      <p className="mt-1 text-slate-500">Platform KPIs and course performance (admin / instructor).</p>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card icon={Users} label="Users" value={t.users} />
        <Card icon={BookOpen} label="Courses" value={t.courses} />
        <Card icon={Activity} label="Enrollments" value={t.enrollments} />
        <Card icon={CheckCircle2} label="Courses completed" value={t.completedCourses} />
        <Card icon={Star} label="Avg rating" value={t.avgRating} />
        <Card icon={Activity} label="Lesson completions" value={t.lessonsCompleted} />
        <Card icon={CheckCircle2} label="Quiz pass rate" value={`${t.quizPassRate}%`} />
        <Card icon={Activity} label="Total interactions" value={t.interactions} />
      </div>

      <h2 className="mt-10 text-lg font-bold">Course performance</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Enrollments</th>
              <th className="px-4 py-3">Views</th>
              <th className="px-4 py-3">Completion</th>
              <th className="px-4 py-3">Lesson finish rate</th>
              <th className="px-4 py-3">Rating</th>
            </tr>
          </thead>
          <tbody>
            {stats.perCourse.map((c) => (
              <tr key={c.id} className="border-b last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/course/${c.id}`} className="font-semibold text-indigo-600 hover:underline">
                    {c.emoji} {c.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{c.enrollments}</td>
                <td className="px-4 py-3">{c.views}</td>
                <td className="px-4 py-3">
                  <span className="mr-2">{c.completionRate}%</span>
                  <span className="inline-block h-1.5 w-12 overflow-hidden rounded-full bg-slate-100 align-middle">
                    <span className="block h-full rounded-full bg-indigo-500" style={{ width: `${c.completionRate}%` }} />
                  </span>
                </td>
                <td className="px-4 py-3">{c.lessonCompletions.pct}%</td>
                <td className="px-4 py-3">{"⭐".repeat(Math.max(1, Math.round(c.rating)))} {c.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Card({ icon: Icon, label, value }: { icon: any; label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
        <Icon size={18} className="text-indigo-500" />
      </div>
      <p className="mt-2 text-3xl font-extrabold">{value}</p>
    </div>
  );
}
