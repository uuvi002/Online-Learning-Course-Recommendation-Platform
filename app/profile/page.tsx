"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, Bookmark, Target, PlayCircle, Award, LogIn } from "lucide-react";
import { useAuth, authHeaders } from "@/components/AuthProvider";
import CourseCard, { CourseCardSkeleton, CourseSummary } from "@/components/CourseCard";

interface MyEnroll {
  courseId: string;
  courseTitle: string;
  courseEmoji: string;
  courseColor: string;
  lessons: number;
  completedLessons: number;
  progressPct: number;
  enrollment: { status: string };
}

export default function ProfilePage() {
  const { user, token, loading } = useAuth();
  const [enrollments, setEnrollments] = useState<MyEnroll[]>([]);
  const [wishlist, setWishlist] = useState<{ courseId: string; title: string; emoji: string; color: string }[]>([]);
  const [skillGap, setSkillGap] = useState<CourseSummary[]>([]);

  useEffect(() => {
    if (!token || !user) return;
    const h = authHeaders(token);
    (async () => {
      const [enr, wsh, gap] = await Promise.all([
        fetch("/api/enrollments", { headers: h }).then((r) => r.json()),
        fetch("/api/wishlist", { headers: h }).then((r) => r.json()),
        fetch("/api/recommend?type=skillgap", { headers: h }).then((r) => r.json()),
      ]);
      setEnrollments(enr || []);
      setWishlist(wsh || []);
      setSkillGap(gap.items || []);
    })();
  }, [token, user]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="skeleton h-32 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <div className="text-6xl">🔐</div>
        <h1 className="mt-4 text-2xl font-extrabold">Sign in to see your learning</h1>
        <p className="mt-2 text-slate-500">Track your enrollments, wishlist, and skill gaps.</p>
        <Link href="/login" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700">
          <LogIn size={18} /> Sign in
        </Link>
      </div>
    );
  }

  const missingSkills = user.goalSkills.filter((g) => !user.skills.some((s) => s.toLowerCase() === g.toLowerCase()));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Profile header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-900 p-8 text-white">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-2xl font-extrabold ring-1 ring-white/20">
            {(user.name || "U").slice(0, 1).toUpperCase()}
          </span>
          <div>
            <h1 className="text-2xl font-extrabold">{user.name}</h1>
            <p className="text-indigo-200">{user.email} · {user.role.toLowerCase()}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Courses in progress" value={enrollments.filter((e) => e.enrollment.status === "ACTIVE").length} />
          <Stat label="Completed" value={enrollments.filter((e) => e.enrollment.status === "COMPLETED").length} />
          <Stat label="Wishlist" value={wishlist.length} />
          <Stat label="Skills" value={user.skills.length} />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* Enrollments */}
          <section>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <GraduationCap size={20} className="text-indigo-600" /> My courses
            </h2>
            {enrollments.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed bg-white p-10 text-center">
                <p className="text-4xl">🎓</p>
                <p className="mt-3 font-semibold text-slate-600">You haven't enrolled yet</p>
                <Link href="/catalog" className="mt-2 inline-block text-sm font-semibold text-indigo-600 hover:underline">
                  Browse catalog →
                </Link>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                {enrollments.map((e) => (
                  <Link key={e.courseId} href={`/course/${e.courseId}/learn`} className="block rounded-2xl border bg-white p-4 hover:shadow-md">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ background: `${e.courseColor}22` }}>
                        {e.courseEmoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold">{e.courseTitle}</p>
                        <p className="text-xs text-slate-500">
                          {e.completedLessons}/{e.lessons} lessons ·{" "}
                          {e.enrollment.status === "COMPLETED" ? (
                            <span className="flex items-center gap-1 font-semibold text-emerald-600">
                              <Award size={12} /> Completed
                            </span>
                          ) : (
                            "In progress"
                          )}
                        </p>
                      </div>
                      <PlayCircle size={22} className="text-indigo-500" />
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500" style={{ width: `${e.progressPct}%` }} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Wishlist */}
          <section>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Bookmark size={20} className="text-indigo-600" /> Wishlist
            </h2>
            {wishlist.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">Nothing saved yet.</p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {wishlist.map((w) => (
                  <Link key={w.courseId} href={`/course/${w.courseId}`} className="flex items-center gap-3 rounded-2xl border bg-white p-3 hover:shadow-md">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl" style={{ background: `${w.color}22` }}>
                      {w.emoji}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{w.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: skills & goals */}
        <aside className="space-y-6">
          <div className="rounded-2xl border bg-white p-5">
            <h3 className="flex items-center gap-2 font-bold">
              <Target size={18} className="text-indigo-600" /> Your profile
            </h3>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Skills you have</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {user.skills.length === 0 && <span className="text-sm text-slate-400">Not set yet</span>}
              {user.skills.map((s) => (
                <span key={s} className="rounded-lg bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700">{s}</span>
              ))}
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">Learning goals</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {user.goalSkills.length === 0 && <span className="text-sm text-slate-400">Not set yet</span>}
              {user.goalSkills.map((s) => (
                <span key={s} className="rounded-lg bg-indigo-100 px-2 py-1 text-xs font-medium text-indigo-700">{s}</span>
              ))}
            </div>
            {missingSkills.length > 0 && (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-700">
                You're missing {missingSkills.join(", ")} toward your goals — check the recommendations below.
              </p>
            )}
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <h3 className="font-bold">Close your skill gaps</h3>
            {skillGap.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">No gap-filling courses found.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {skillGap.map((c) => (
                  <Link key={c.id} href={`/course/${c.id}`} className="flex items-center gap-2.5 rounded-xl border p-2.5 hover:bg-slate-50">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg" style={{ background: `${c.color}22` }}>
                      {c.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{c.title}</span>
                      <span className="text-xs text-slate-400">{c.skills.slice(0, 2).join(", ")}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 text-center ring-1 ring-white/10">
      <p className="text-3xl font-extrabold">{value}</p>
      <p className="text-xs text-indigo-200">{label}</p>
    </div>
  );
}
