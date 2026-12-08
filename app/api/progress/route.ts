import { NextRequest } from "next/server";
import { json, requireUser } from "@/lib/api";
import { getDB, uid, save } from "@/lib/store";

export async function POST(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);

  const body = await req.json().catch(() => ({}));
  const { courseId, lessonId, secondsWatched, completed } = body;

  if (!courseId || !lessonId) return json({ error: "courseId and lessonId are required" }, 400);

  const db = getDB();
  const enrollment = db.enrollments.find((e) => e.userId === user.id && e.courseId === courseId);
  if (!enrollment) return json({ error: "Not enrolled" }, 403);

  const lesson = db.lessons.find((l) => l.id === lessonId);
  if (!lesson) return json({ error: "Lesson not found" }, 404);

  let row = db.progress.find((p) => p.enrollmentId === enrollment.id && p.lessonId === lessonId);

  if (!row) {
    row = {
      id: uid("prg"),
      enrollmentId: enrollment.id,
      lessonId,
      completed: !!completed,
      secondsWatched: Number(secondsWatched) || 0,
      updatedAt: new Date().toISOString(),
    };
    db.progress.push(row);
  } else {
    row.secondsWatched = Math.max(row.secondsWatched, Number(secondsWatched) || 0);
    if (completed) row.completed = true;
    row.updatedAt = new Date().toISOString();
  }

  if (completed) {
    db.interactions.push({
      id: uid("int"),
      userId: user.id,
      courseId,
      event: "finish_lesson",
      meta: { lessonId },
      ts: new Date().toISOString(),
    });
  }

  // Check course completion
  const lessons = db.lessons.filter((l) => l.courseId === courseId);
  const completedCount = db.progress.filter(
    (p) => p.enrollmentId === enrollment.id && p.completed && lessons.some((l) => l.id === p.lessonId)
  ).length;

  if (completedCount >= lessons.length && enrollment.status !== "COMPLETED") {
    enrollment.status = "COMPLETED";
    enrollment.completedAt = new Date().toISOString();
    db.interactions.push({
      id: uid("int"),
      userId: user.id,
      courseId,
      event: "rate",
      ts: new Date().toISOString(),
    });
  }

  save();
  return json({ row, courseStatus: enrollment.status });
}
