import { NextRequest } from "next/server";
import { json, requireUser } from "@/lib/api";
import { getDB, uid, save } from "@/lib/store";

export async function POST(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);

  const body = await req.json().catch(() => ({}));
  const { courseId, event, meta } = body;

  if (!courseId || !event) return json({ error: "courseId and event are required" }, 400);

  const db = getDB();
  const courseExists = db.courses.some((c) => c.id === courseId);
  if (!courseExists) return json({ error: "Course not found" }, 404);

  const allowed = ["view", "wishlist", "enroll", "start_lesson", "finish_lesson", "rate", "search"];
  if (!allowed.includes(event)) return json({ error: "Unknown event" }, 400);

  db.interactions.push({
    id: uid("int"),
    userId: user.id,
    courseId: String(courseId),
    event: String(event),
    meta: meta || undefined,
    ts: new Date().toISOString(),
  });

  save();
  return json({ ok: true });
}
