import { NextRequest } from "next/server";
import { json, requireUser } from "@/lib/api";
import { getDB, uid, save } from "@/lib/store";

export async function POST(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);

  const body = await req.json().catch(() => ({}));
  const { courseId } = body;

  if (!courseId) return json({ error: "courseId is required" }, 400);

  const db = getDB();
  const course = db.courses.find((c) => c.id === courseId);
  if (!course) return json({ error: "Course not found" }, 404);

  const existing = db.enrollments.find((e) => e.userId === user.id && e.courseId === courseId);
  if (existing) return json({ enrollment: existing, error: "Already enrolled" });

  const enrollment = {
    id: uid("enr"),
    userId: user.id,
    courseId,
    status: "ACTIVE" as const,
    startedAt: new Date().toISOString(),
  };

  db.enrollments.push(enrollment);
  db.interactions.push({
    id: uid("int"),
    userId: user.id,
    courseId,
    event: "enroll",
    ts: new Date().toISOString(),
  });

  save();
  return json({ enrollment }, 201);
}

export async function GET(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);

  const db = getDB();
  const enrollments = db.enrollments.filter((e) => e.userId === user.id).map((e) => {
    const course = db.courses.find((c) => c.id === e.courseId);
    if (!course) return null;
    const lessons = db.lessons.filter((l) => l.courseId === e.courseId).length;
    const progressRows = db.progress.filter((p) => p.enrollmentId === e.id);
    const completedLessons = progressRows.filter((p) => p.completed).length;
    const completedLessonIds = progressRows.filter((p) => p.completed).map((p) => p.lessonId);
    return {
      enrollment: e,
      courseId: e.courseId,
      courseTitle: course.title,
      courseEmoji: course.emoji,
      courseColor: course.color,
      lessons,
      completedLessons,
      completedLessonIds,
      progressPct: lessons ? Math.round((completedLessons / lessons) * 100) : 0,
    };
  }).filter(Boolean);

  return json(enrollments);
}
