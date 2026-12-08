import { NextRequest } from "next/server";
import { json, requireUser } from "@/lib/api";
import { getDB } from "@/lib/store";
import { recommendForUser, recommendSimilar, recommendSkillGap, summarizeCourse, trending } from "@/lib/recommender";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const type = url.searchParams.get("type") || "user";
  const courseId = url.searchParams.get("course_id") || "";
  const k = parseInt(url.searchParams.get("k") || "12", 10);

  const db = getDB();
  const user = requireUser(req);
  const uid = user ? user.id : "guest";

  let ids: string[] = [];

  if (type === "similar" && courseId) {
    ids = recommendSimilar(courseId, k);
  } else if (type === "skillgap" && user) {
    ids = recommendSkillGap(user.skills, user.goalSkills, k);
  } else if (type === "trending") {
    ids = trending(k);
  } else {
    ids = recommendForUser(uid, k);
  }

  const items = ids.map((id) => {
    const c = db.courses.find((x) => x.id === id);
    return c ? summarizeCourse(c) : null;
  }).filter(Boolean);

  return json({ items, type });
}
