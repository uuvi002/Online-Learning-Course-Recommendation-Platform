import { NextRequest } from "next/server";
import { json, requireUser } from "@/lib/api";
import { getDB } from "@/lib/store";
import { summarizeCourse } from "@/lib/recommender";

export async function GET(req: NextRequest) {
  const user = requireUser(req);
  if (!user || (user.role !== "ADMIN" && user.role !== "INSTRUCTOR")) {
    return json({ error: "Admin only" }, 403);
  }

  const db = getDB();
  const enrollments = db.enrollments;
  const interactions = db.interactions;
  const ratings = db.ratings;

  const totalLessonsCompleted = db.progress.filter((p) => p.completed).length;
  const lessons = db.lessons;

  const perCourse = db.courses.map((c) => {
    const summary = summarizeCourse(c);
    const cEnr = enrollments.filter((e) => e.courseId === c.id).length;
    const cViews = interactions.filter((i) => i.courseId === c.id && i.event === "view").length;
    const cStart = interactions.filter((i) => i.courseId === c.id && i.event === "start_lesson").length;
    const cFinish = interactions.filter((i) => i.courseId === c.id && i.event === "finish_lesson").length;
    const completed = db.enrollments.filter((e) => e.courseId === c.id && e.status === "COMPLETED").length;
    return {
      id: c.id,
      title: c.title,
      emoji: c.emoji,
      enrollments: cEnr,
      views: cViews,
      completionRate: cEnr ? Math.round((completed / cEnr) * 100) : 0,
      rating: summary.rating,
      lessons: lessons.filter((l) => l.courseId === c.id).length,
      lessonCompletions: {
        start: cStart,
        finish: cFinish,
        pct: cStart ? Math.round((cFinish / cStart) * 100) : 0,
      },
    };
  });

  const quizPasses = db.progress.filter((p) => p.completed).length;

  return json({
    totals: {
      users: db.users.length,
      courses: db.courses.length,
      enrollments: enrollments.length,
      completedCourses: enrollments.filter((e) => e.status === "COMPLETED").length,
      interactions: interactions.length,
      ratings: ratings.length,
      lessonsCompleted: totalLessonsCompleted,
      quizPassRate: lessons.length ? Math.round((quizPasses / lessons.length) * 100) : 0,
      avgRating: ratings.length ? Math.round((ratings.reduce((s, r) => s + r.stars, 0) / ratings.length) * 10) / 10 : 0,
    },
    perCourse,
  });
}
