import { NextRequest } from "next/server";
import { json, requireUser } from "@/lib/api";
import { getDB, uid, save } from "@/lib/store";

export async function POST(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);

  const body = await req.json().catch(() => ({}));
  const { courseId, stars, comment } = body;

  if (!courseId || !stars) return json({ error: "courseId and stars are required" }, 400);

  const n = Number(stars);
  if (n < 1 || n > 5) return json({ error: "stars must be between 1 and 5" }, 400);

  const db = getDB();
  const course = db.courses.find((c) => c.id === courseId);
  if (!course) return json({ error: "Course not found" }, 404);

  let rating = db.ratings.find((r) => r.userId === user.id && r.courseId === courseId);

  if (rating) {
    rating.stars = n;
    rating.comment = comment ? String(comment) : undefined;
    rating.createdAt = new Date().toISOString();
  } else {
    rating = {
      id: uid("rtg"),
      userId: user.id,
      courseId,
      stars: n,
      comment: comment ? String(comment) : undefined,
      createdAt: new Date().toISOString(),
    };
    db.ratings.push(rating);
  }

  db.interactions.push({
    id: uid("int"),
    userId: user.id,
    courseId,
    event: "rate",
    meta: { stars: n },
    ts: new Date().toISOString(),
  });

  save();
  return json({ rating });
}
