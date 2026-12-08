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

  const existing = db.wishlists.find((w) => w.userId === user.id && w.courseId === courseId);
  if (existing) {
    db.wishlists = db.wishlists.filter((w) => w.id !== existing.id);
    save();
    return json({ bookmarked: false });
  }

  db.wishlists.push({ id: uid("wsh"), userId: user.id, courseId, createdAt: new Date().toISOString() });
  db.interactions.push({
    id: uid("int"),
    userId: user.id,
    courseId,
    event: "wishlist",
    ts: new Date().toISOString(),
  });
  save();
  return json({ bookmarked: true });
}

export async function GET(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);

  const db = getDB();
  const items = db.wishlists
    .filter((w) => w.userId === user.id)
    .map((w) => {
      const course = db.courses.find((c) => c.id === w.courseId);
      return course ? { courseId: course.id, title: course.title, emoji: course.emoji, color: course.color, price: course.price } : null;
    })
    .filter(Boolean);

  return json(items);
}
