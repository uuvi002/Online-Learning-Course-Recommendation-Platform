import { NextRequest } from "next/server";
import { json } from "@/lib/api";
import { getDB } from "@/lib/store";

export async function GET(req: NextRequest) {
  const db = getDB();
  const url = new URL(req.url);
  const id = url.pathname.split("/").filter(Boolean).pop() || "";

  const lesson = db.lessons.find((l) => l.id === id);
  if (!lesson) return json({ error: "Lesson not found" }, 404);

  return json({
    lesson: {
      id: lesson.id,
      courseId: lesson.courseId,
      title: lesson.title,
      order: lesson.order,
      durationS: lesson.durationS,
      contentMd: lesson.contentMd,
      hasQuiz: !!lesson.quiz,
      quiz: lesson.quiz || null,
    },
    course: (() => {
      const c = db.courses.find((x) => x.id === lesson.courseId);
      return c ? { id: c.id, title: c.title, emoji: c.emoji, color: c.color } : null;
    })(),
  });
}
