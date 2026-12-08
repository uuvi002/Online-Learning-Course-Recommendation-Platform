import { NextRequest } from "next/server";
import { json, requireUser } from "@/lib/api";
import { getDB } from "@/lib/store";
import { summarizeCourse, recommendSimilar } from "@/lib/recommender";
import { publicUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const db = getDB();
  const url = new URL(req.url);
  const id = url.pathname.split("/").filter(Boolean).pop() || "";

  const course = db.courses.find((c) => c.id === id);
  if (!course) return json({ error: "Course not found" }, 404);

  const author = db.users.find((u) => u.id === course.authorId);
  const lessons = db.lessons
    .filter((l) => l.courseId === id)
    .sort((a, b) => a.order - b.order)
    .map((l) => ({
      id: l.id,
      title: l.title,
      order: l.order,
      durationS: l.durationS,
      hasQuiz: !!l.quiz,
    }));

  const ratings = db.ratings
    .filter((r) => r.courseId === id)
    .map((r) => {
      const u = db.users.find((x) => x.id === r.userId);
      return { id: r.id, stars: r.stars, comment: r.comment, createdAt: r.createdAt, user: u ? publicUser(u) : null };
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const user = requireUser(req);
  let enrollment = null;
  let wishlisted = false;
  if (user) {
    enrollment = db.enrollments.find((e) => e.userId === user.id && e.courseId === id) || null;
    wishlisted = db.wishlists.some((w) => w.userId === user.id && w.courseId === id);
  }

  return json({
    course: summarizeCourse(course),
    author: author ? publicUser(author) : null,
    lessons,
    ratings,
    enrollment,
    wishlisted,
    similar: recommendSimilar(id, 6),
  });
}
