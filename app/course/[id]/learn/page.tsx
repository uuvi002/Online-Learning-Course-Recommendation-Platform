"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { PlayCircle, CheckCircle2, Circle, X, PartyPopper, ChevronLeft, ChevronRight, Award } from "lucide-react";
import { useAuth, authHeaders } from "@/components/AuthProvider";
import { fmtDuration } from "@/components/CourseCard";

interface LessonData {
  lesson: {
    id: string;
    courseId: string;
    title: string;
    order: number;
    durationS: number;
    contentMd: string;
    hasQuiz: boolean;
    quiz: { title: string; passPct: number; items: { q: string; options: string[]; answerIndex: number }[] } | null;
  };
  course: { id: string; title: string; emoji: string; color: string };
}

export default function LearnPage() {
  const { token } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [lessons, setLessons] = useState<{ id: string; title: string; order: number; durationS: number; hasQuiz: boolean }[]>([]);
  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [courseStatus, setCourseStatus] = useState("ACTIVE");
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean; total: number } | null>(null);
  const [certificate, setCertificate] = useState(false);

  const courseId = params.id;
  const activeLessonId = searchParams.get("lesson") || "";

  const loadLesson = useCallback(async (lessonId: string) => {
    const res = await fetch(`/api/lessons/${lessonId}`);
    if (res.ok) {
      const d = await res.json();
      setLesson(d);
      setQuizAnswers([]);
      setQuizResult(null);
    }
  }, []);

  const load = useCallback(async () => {
    const [detail, enr] = await Promise.all([
      fetch(`/api/courses/${courseId}`, { headers: authHeaders(token) }).then((r) => r.json()),
      fetch(`/api/enrollments`, { headers: authHeaders(token) }).then((r) => r.json()),
    ]);

    if (detail.lessons) setLessons(detail.lessons);

    const myEnroll = (enr || []).find((e: any) => e.courseId === courseId);
    if (myEnroll) {
      setCourseStatus(myEnroll.enrollment.status);
      const ids = myEnroll.completedLessonIds || [];
      setCompleted(new Set(ids));
    }

    const target = activeLessonId || detail.lessons?.[0]?.id;
    if (target) loadLesson(target);
  }, [courseId, token, activeLessonId, loadLesson]);

  useEffect(() => {
    load();
  }, [load]);

  const markComplete = async () => {
    if (!lesson) return;
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders(token) },
      body: JSON.stringify({ courseId, lessonId: lesson.lesson.id, completed: true }),
    });
    setCompleted((prev) => new Set(prev).add(lesson.lesson.id));
    const next = lessons.find((l) => l.order === lesson.lesson.order + 1);
    if (next) {
      openLesson(next.id);
    } else {
      const res = await fetch(`/api/enrollments`, { headers: authHeaders(token) }).then((r) => r.json());
      const myEnroll = res.find((e: any) => e.courseId === courseId);
      if (myEnroll?.enrollment.status === "COMPLETED") {
        setCourseStatus("COMPLETED");
        setCertificate(true);
      }
    }
  };

  const openLesson = (id: string) => {
    router.push(`/course/${courseId}/learn?lesson=${id}`);
  };

  const startQuiz = () => {
    setQuizOpen(true);
    setQuizResult(null);
    setQuizAnswers(new Array(lesson?.lesson.hasQuiz ? 3 : 0).fill(-1));
  };

  const submitQuiz = () => {
    if (!lesson?.lesson.quiz) return;
    const items = lesson.lesson.quiz.items;
    let score = 0;
    quizAnswers.forEach((a, i) => {
      if (a === items[i]?.answerIndex) score++;
    });
    const pct = Math.round((score / items.length) * 100);
    const passed = pct >= (lesson.lesson.quiz.passPct || 70);
    setQuizResult({ score, passed, total: items.length });
    if (passed) markComplete();
  };

  const progressPct = lessons.length ? Math.round((completed.size / lessons.length) * 100) : 0;

  if (!lesson) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="skeleton h-72 w-full" />
      </div>
    );
  }

  const allDone = lessons.length > 0 && lessons.every((l) => completed.has(l.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Quiz Modal */}
      {quizOpen && lesson.lesson.quiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{lesson.lesson.quiz.title}</h3>
              <button onClick={() => setQuizOpen(false)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            {!quizResult ? (
              <>
                <div className="mt-4 space-y-5">
                  {lesson.lesson.quiz.items.map((item, i) => (
                    <div key={i}>
                      <p className="font-semibold">
                        {i + 1}. {item.q}
                      </p>
                      <div className="mt-2 grid gap-2">
                        {item.options.map((opt, oi) => (
                          <button
                            key={oi}
                            onClick={() => setQuizAnswers((prev) => { const arr = [...prev]; arr[i] = oi; return arr; })}
                            className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                              quizAnswers[i] === oi ? "border-indigo-500 bg-indigo-50 font-medium" : "border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={submitQuiz}
                  disabled={quizAnswers.some((a) => a === -1)}
                  className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Submit quiz
                </button>
              </>
            ) : (
              <div className="mt-4 text-center">
                <div className="text-5xl">{quizResult.passed ? "🎉" : "📚"}</div>
                <p className={`mt-3 text-2xl font-extrabold ${quizResult.passed ? "text-emerald-600" : "text-rose-600"}`}>
                  {quizResult.score}/{quizResult.total} correct
                </p>
                <p className="text-slate-500">
                  {quizResult.passed ? "You passed! Lesson marked complete." : "You need " + lesson.lesson.quiz.passPct + "% to pass. Try again."}
                </p>
                <button onClick={() => setQuizOpen(false)} className="mt-4 rounded-xl bg-slate-900 px-6 py-2.5 font-semibold text-white hover:bg-slate-700">
                  {quizResult.passed ? "Continue" : "Close"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Certificate Modal */}
      {certificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-8 text-center shadow-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
              <Award size={40} className="text-amber-500" />
            </div>
            <h3 className="mt-4 text-2xl font-extrabold">Certificate of Completion</h3>
            <p className="mt-2 text-slate-500">
              Congratulations! You have completed <b>{lesson.course.title}</b>.
            </p>
            <div className="mx-auto mt-6 w-full rounded-2xl border-2 border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-6">
              <p className="text-xs uppercase tracking-widest text-indigo-400">LearnHub presents</p>
              <p className="mt-3 font-serif text-2xl font-bold text-indigo-900">Certificate of Completion</p>
              <div className="mt-6 border-t border-dashed border-indigo-200 pt-6">
                <p className="text-sm text-slate-500">This certifies that the learner has successfully completed</p>
                <p className="mt-2 text-lg font-bold">{lesson.course.title}</p>
                <p className="mt-3 text-xs text-slate-400">Issued by LearnHub · Online Learning & Course Recommendation Platform</p>
              </div>
            </div>
            <button onClick={() => setCertificate(false)} className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700">
              Awesome, thanks!
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sidebar lessons */}
        <aside className="order-2 lg:order-1">
          <div className="rounded-2xl border bg-white p-4">
            <Link href={`/course/${courseId}`} className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline">
              <ChevronLeft size={16} /> Back to course
            </Link>
            <h2 className="mt-3 line-clamp-2 font-bold">{lesson.course.title}</h2>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all" style={{ width: `${progressPct}%` }} />
            </div>
            <p className="mt-1 text-right text-xs text-slate-400">{progressPct}%</p>

            <div className="mt-4 space-y-1">
              {lessons.map((l) => {
                const done = completed.has(l.id);
                const active = l.id === lesson.lesson.id;
                return (
                  <button
                    key={l.id}
                    onClick={() => openLesson(l.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                      active ? "bg-indigo-50 font-semibold text-indigo-700" : "hover:bg-slate-50"
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 size={18} className="shrink-0 text-emerald-500" />
                    ) : (
                      <Circle size={18} className="shrink-0 text-slate-300" />
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      <span className="block truncate">{l.title}</span>
                      <span className="text-[11px] text-slate-400">{fmtDuration(l.durationS)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main player */}
        <div className="order-1 lg:order-2 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border bg-white">
            <div className="relative flex h-64 items-center justify-center md:h-80" style={{ background: `linear-gradient(135deg, ${lesson.course.color}33, ${lesson.course.color}66)` }}>
              <div className="text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/90 shadow-lg">
                  <PlayCircle size={40} className="text-indigo-600" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-700">Lesson {lesson.lesson.order} · {fmtDuration(lesson.lesson.durationS)}</p>
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between gap-3">
                <h1 className="text-xl font-extrabold">{lesson.lesson.title}</h1>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const prev = lessons.find((l) => l.order === lesson.lesson.order - 1);
                      if (prev) openLesson(prev.id);
                    }}
                    disabled={lesson.lesson.order === 1}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => {
                      const next = lessons.find((l) => l.order === lesson.lesson.order + 1);
                      if (next) openLesson(next.id);
                    }}
                    disabled={lesson.lesson.order === lessons.length}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="prose mt-4 max-w-none text-slate-600">
                {lesson.lesson.contentMd.split("\n").map((line, i) => {
                  if (line.startsWith("## ")) return <h3 key={i} className="mt-4 text-lg font-bold text-slate-800">{line.slice(3)}</h3>;
                  if (line.trim() === "") return <div key={i} className="h-3" />;
                  if (line.startsWith("```")) return null;
                  if (line.startsWith("- ")) return <li key={i} className="ml-4 list-disc">{line.slice(2)}</li>;
                  if (line.startsWith("**")) return <p key={i} className="font-semibold text-slate-800">{line.replace(/\*\*/g, "")}</p>;
                  return <p key={i}>{line}</p>;
                })}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                {lesson.lesson.hasQuiz && !quizResult?.passed && (
                  <button onClick={startQuiz} className="flex-1 rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700">
                    Take the quiz
                  </button>
                )}
                {lesson.lesson.hasQuiz && quizResult?.passed && (
                  <div className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 font-bold text-emerald-700">
                    <PartyPopper size={18} /> Quiz passed!
                  </div>
                )}
                <button onClick={markComplete} disabled={completed.has(lesson.lesson.id)} className="flex-1 rounded-xl border-2 border-emerald-500 py-3 font-bold text-emerald-600 hover:bg-emerald-50 disabled:border-emerald-200 disabled:text-emerald-300">
                  {completed.has(lesson.lesson.id) ? "Lesson completed ✓" : "Mark lesson complete"}
                </button>
              </div>

              {allDone && courseStatus === "COMPLETED" && (
                <button onClick={() => setCertificate(true)} className="mt-3 w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 py-3 font-bold text-white hover:from-amber-500 hover:to-orange-500">
                  <Award size={18} className="mr-1 inline" /> View your certificate
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
