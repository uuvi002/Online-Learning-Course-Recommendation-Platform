"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Star, Clock, Layers, PlayCircle, Users, Bookmark, Award, CheckCircle2 } from "lucide-react";
import CourseCard, { CourseCardSkeleton, CourseSummary, levelBadge, fmtDuration } from "@/components/CourseCard";
import { useAuth, authHeaders } from "@/components/AuthProvider";

interface CourseDetail {
  course: CourseSummary;
  author: { name: string; id: string } | null;
  lessons: { id: string; title: string; order: number; durationS: number; hasQuiz: boolean }[];
  ratings: { id: string; stars: number; comment?: string; user: { name: string } | null }[];
  enrollment: { id: string; status: string } | null;
  wishlisted: boolean;
  similar: string[];
}

export default function CoursePage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<CourseDetail | null>(null);
  const [similarCourses, setSimilarCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [rated, setRated] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/courses/${params.id}`, { headers: authHeaders(token) });
    const d = await res.json();
    if (res.ok) {
      setData(d);
      const sim = await Promise.all((d.similar || []).map((id: string) => fetch(`/api/courses/${id}`).then((r) => r.json())));
      setSimilarCourses(sim.map((s: any) => s.course).filter(Boolean));
    }
    setLoading(false);
  }, [params.id, token]);

  useEffect(() => {
    load();
  }, [load]);

  const enroll = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setEnrolling(true);
    await fetch("/api/enrollments", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders(token) },
      body: JSON.stringify({ courseId: params.id }),
    });
    await load();
    setEnrolling(false);
  };

  const toggleBookmark = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setBookmarking(true);
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders(token) },
      body: JSON.stringify({ courseId: params.id }),
    });
    await load();
    setBookmarking(false);
  };

  const submitRating = async () => {
    if (!user) return;
    await fetch("/api/ratings", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders(token) },
      body: JSON.stringify({ courseId: params.id, stars: rating, comment }),
    });
    setRated(true);
    await load();
  };

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="h-40 rounded-3xl bg-gradient-to-br from-slate-200 to-slate-100" />
        <div className="mt-6 grid gap-8 md:grid-cols-3">
          <div className="space-y-3 md:col-span-2">
            <div className="skeleton h-8 w-2/3" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-5/6" />
            <div className="skeleton h-32 w-full" />
          </div>
          <div className="space-y-3">
            <div className="skeleton h-48 w-full" />
            <div className="skeleton h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const { course, author, lessons, ratings, enrollment, wishlisted } = data;
  const isEnrolled = !!enrollment && enrollment.status !== "DROPPED";

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Header */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white">
        <div className="grid gap-6 p-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${levelBadge(course.level)}`}>
                {course.level.toLowerCase()}
              </span>
              {course.tags.map((t) => (
                <span key={t} className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-indigo-100">
                  {t}
                </span>
              ))}
            </div>
            <h1 className="mt-4 text-2xl font-extrabold leading-tight md:text-4xl">{course.title}</h1>
            {course.subtitle && <p className="mt-2 text-indigo-200">{course.subtitle}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-indigo-100">
              <span className="flex items-center gap-1">
                <Star size={15} className="fill-amber-400 text-amber-400" /> {course.rating} ({course.ratingCount} ratings)
              </span>
              <span className="flex items-center gap-1">
                <Users size={15} /> {course.enrollments} enrolled
              </span>
              <span className="flex items-center gap-1">
                <Layers size={15} /> {course.lessons} lessons
              </span>
              <span className="flex items-center gap-1">
                <Clock size={15} /> {fmtDuration(course.durationS)}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {course.skills.map((s) => (
                <span key={s} className="rounded-lg bg-white/10 px-2 py-1 text-xs font-medium text-indigo-100">
                  {s}
                </span>
              ))}
            </div>
            {author && <p className="mt-4 text-sm text-indigo-200">Created by <b className="text-white">{author.name}</b></p>}
          </div>

          <div className="flex flex-col justify-center gap-3 rounded-2xl bg-white/10 p-6 backdrop-blur">
            <div className="text-center">
              <span className="text-5xl">{course.emoji}</span>
            </div>
            <div className="text-center">
              <span className="text-3xl font-extrabold">₹{course.price}</span>
            </div>
            {isEnrolled ? (
              <Link
                href={`/course/${course.id}/learn`}
                className="flex items-center justify-center gap-2 rounded-xl bg-white py-3 font-bold text-slate-900 hover:bg-indigo-50"
              >
                <PlayCircle size={18} /> Continue learning
              </Link>
            ) : (
              <button
                onClick={enroll}
                disabled={enrolling}
                className="rounded-xl bg-white py-3 font-bold text-slate-900 hover:bg-indigo-50 disabled:opacity-60"
              >
                {enrolling ? "Enrolling…" : "Enroll now"}
              </button>
            )}
            <button
              onClick={toggleBookmark}
              disabled={bookmarking}
              className="flex items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-sm font-semibold ring-1 ring-white/30 hover:bg-white/20"
            >
              <Bookmark size={16} className={wishlisted ? "fill-white" : ""} />
              {wishlisted ? "Saved to wishlist" : "Save to wishlist"}
            </button>
            {enrollment?.status === "COMPLETED" && (
              <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 py-2 text-sm font-semibold text-emerald-200">
                <Award size={16} /> Certificate earned!
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left: description + lessons */}
        <div className="space-y-8 lg:col-span-2">
          <section>
            <h2 className="text-lg font-bold">About this course</h2>
            <p className="mt-2 leading-relaxed text-slate-600">{course.subtitle ? course.subtitle + ". " : ""}{course.desc}</p>
          </section>

          <section>
            <h2 className="text-lg font-bold">Course content</h2>
            <p className="text-sm text-slate-500">{lessons.length} lessons</p>
            <div className="mt-3 divide-y rounded-2xl border bg-white">
              {lessons.map((l) => (
                <Link
                  key={l.id}
                  href={isEnrolled ? `/course/${course.id}/learn?lesson=${l.id}` : `/course/${course.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-600">
                    {l.order}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{l.title}</span>
                    <span className="text-xs text-slate-400">
                      {fmtDuration(l.durationS)} {l.hasQuiz && "· includes quiz"}
                    </span>
                  </span>
                  <PlayCircle size={18} className="text-slate-300" />
                </Link>
              ))}
            </div>
          </section>

          {/* Ratings */}
          <section>
            <h2 className="text-lg font-bold">Ratings & reviews</h2>
            <div className="mt-3 flex items-center gap-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setRating(s)}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border text-lg transition ${
                    rating >= s ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  {rating >= s ? "⭐" : <Star size={18} className="text-slate-300" />}
                </button>
              ))}
            </div>
            {user && (
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Leave a short review (optional)…"
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
                />
                <button
                  onClick={submitRating}
                  disabled={!rating || rated}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {rated ? "Thank you!" : "Submit rating"}
                </button>
              </div>
            )}

            <div className="mt-4 space-y-3">
              {ratings.length === 0 && <p className="text-sm text-slate-400">No reviews yet. Be the first!</p>}
              {ratings.map((r) => (
                <div key={r.id} className="rounded-xl border bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{r.user?.name || "Anonymous"}</span>
                    <span className="text-sm">{"⭐".repeat(r.stars)}</span>
                  </div>
                  {r.comment && <p className="mt-1 text-sm text-slate-600">{r.comment}</p>}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right sidebar: similar */}
        <aside>
          <h2 className="text-lg font-bold">Courses you may like</h2>
          {similarCourses.length === 0 ? (
            <div className="mt-3 grid gap-3">
              {[0, 1, 2].map((i) => (
                <CourseCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="mt-3 grid gap-3">
              {similarCourses.map((c) => (
                <Link
                  key={c.id}
                  href={`/course/${c.id}`}
                  className="flex items-center gap-3 rounded-2xl border bg-white p-3 hover:shadow-md"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ background: `${c.color}22` }}>
                    {c.emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{c.title}</span>
                    <span className="text-xs text-slate-500">
                      {c.level.toLowerCase()} · ₹{c.price}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                      <Star size={12} className="fill-amber-400 text-amber-400" /> {c.rating} ({c.ratingCount})
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
            <div className="flex items-center gap-2 text-indigo-700">
              <CheckCircle2 size={18} />
              <span className="font-semibold">How it works</span>
            </div>
            <ul className="mt-2 space-y-1.5 text-sm text-indigo-900/70">
              <li>1. Enroll in a course</li>
              <li>2. Watch lessons & take quizzes</li>
              <li>3. Mark 100% complete for a certificate</li>
              <li>4. Get personalized recommendations</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
