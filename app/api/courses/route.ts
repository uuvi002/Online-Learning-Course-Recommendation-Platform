import { NextRequest } from "next/server";
import { json } from "@/lib/api";
import { getDB, uid, save } from "@/lib/store";
import { summarizeCourse } from "@/lib/recommender";
import { requireUser } from "@/lib/api";
import { Course } from "@/lib/types";

export async function GET(req: NextRequest) {
  const db = getDB();
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").toLowerCase();
  const level = url.searchParams.get("level") || "";
  const skill = url.searchParams.get("skill") || "";
  const limit = parseInt(url.searchParams.get("limit") || "100", 10);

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

  return json(list.slice(0, limit).map(summarizeCourse));
}

export async function POST(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);
  if (user.role !== "INSTRUCTOR" && user.role !== "ADMIN") {
    return json({ error: "Instructors only" }, 403);
  }

  const body = await req.json().catch(() => ({}));
  const { title, subtitle, desc, level = "BEGINNER", skills = [], tags = [], price = 0, color = "#0ea5e9", emoji = "📘" } = body;

  if (!title || !desc) return json({ error: "title and desc are required" }, 400);

  const db = getDB();
  const course: Course = {
    id: uid("crs"),
    title: String(title),
    subtitle: subtitle ? String(subtitle) : undefined,
    desc: String(desc),
    level,
    skills: Array.isArray(skills) ? skills.map(String) : [],
    tags: Array.isArray(tags) ? tags.map(String) : [],
    thumbUrl: "",
    color: String(color),
    emoji: String(emoji),
    authorId: user.id,
    price: Number(price) || 0,
    createdAt: new Date().toISOString(),
  };

  db.courses.push(course);
  save();
  return json(summarizeCourse(course), 201);
}
