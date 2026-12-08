import { NextRequest } from "next/server";
import { json, getToken } from "@/lib/api";
import { getDB } from "@/lib/store";
import { getUserByToken } from "@/lib/auth";
import { summarizeCourse } from "@/lib/recommender";

export async function GET(req: NextRequest) {
  const db = getDB();
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").toLowerCase();
  const level = url.searchParams.get("level") || "";
  const skill = url.searchParams.get("skill") || "";
  const tag = url.searchParams.get("tag") || "";

  let list = [...db.courses];

  if (q) {
    list = list.filter((c) =>
      [c.title, c.subtitle || "", c.desc, c.skills.join(" "), c.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }
  if (level) list = list.filter((c) => c.level === level.toUpperCase());
  if (skill) list = list.filter((c) => c.skills.some((s) => s.toLowerCase() === skill.toLowerCase()));
  if (tag) list = list.filter((c) => c.tags.some((t) => t.toLowerCase() === tag.toLowerCase()));

  // Track view interaction for logged-in users (recommendation feedback)
  const token = getToken(req);
  const user = getUserByToken(token);
  if (user && q) {
    const hit = list[0];
    if (hit) {
      db.interactions.push({
        id: `int-view-${Date.now()}`,
        userId: user.id,
        courseId: hit.id,
        event: "view",
        meta: { q },
        ts: new Date().toISOString(),
      });
    }
  }

  const results = list.map(summarizeCourse);

  const allSkills = Array.from(new Set(db.courses.flatMap((c) => c.skills))).sort();
  const allTags = Array.from(new Set(db.courses.flatMap((c) => c.tags))).sort();

  return json({ results, total: results.length, facets: { levels: ["BEGINNER", "INTERMEDIATE", "ADVANCED"], skills: allSkills, tags: allTags } });
}
