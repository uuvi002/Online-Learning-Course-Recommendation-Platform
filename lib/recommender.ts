import { getDB } from "./store";
import { Course } from "./types";

// ---------------- Lightweight TF-IDF over course text ----------------

type Corpus = Map<string, Map<string, number>>; // courseId -> term -> tfidf

function tokenize(text: string): string[] {
  return (text + "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

function buildTermFrequency(text: string): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokenize(text)) tf.set(t, (tf.get(t) || 0) + 1);
  return tf;
}

function buildCorpus(courses: Course[]): Corpus {
  const df = new Map<string, number>();
  const raw = new Map<string, Map<string, number>>();

  for (const c of courses) {
    const text = [c.title, c.subtitle || "", c.desc, c.tags.join(" "), c.skills.join(" "), c.level].join(" ");
    const tf = buildTermFrequency(text);
    raw.set(c.id, tf);
    for (const term of tf.keys()) df.set(term, (df.get(term) || 0) + 1);
  }

  const N = courses.length;
  const corpus: Corpus = new Map();
  for (const [cid, tf] of raw) {
    const vec = new Map<string, number>();
    for (const [term, count] of tf) {
      const idf = Math.log((1 + N) / (1 + (df.get(term) || 0))) + 1;
      vec.set(term, count * idf);
    }
    corpus.set(cid, vec);
  }
  return corpus;
}

function cosine(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let aNorm = 0;
  let bNorm = 0;
  for (const [t, v] of a) {
    aNorm += v * v;
    if (b.has(t)) dot += v * b.get(t)!;
  }
  for (const v of b.values()) bNorm += v * v;
  if (aNorm === 0 || bNorm === 0) return 0;
  return dot / (Math.sqrt(aNorm) * Math.sqrt(bNorm));
}

// ---------------- Engine ----------------

let cache: { corpus?: Corpus; sim?: Map<string, number> } = {};

function getCorpus() {
  const db = getDB();
  if (!cache.corpus) cache.corpus = buildCorpus(db.courses);
  return cache.corpus!;
}

function getSimilarityMatrix() {
  if (cache.sim) return cache.sim;
  const db = getDB();
  const corpus = getCorpus();
  const sim = new Map<string, number>();
  for (let i = 0; i < db.courses.length; i++) {
    for (let j = i + 1; j < db.courses.length; j++) {
      const a = db.courses[i].id;
      const b = db.courses[j].id;
      const s = cosine(corpus.get(a)!, corpus.get(b)!);
      sim.set(`${a}::${b}`, s);
      sim.set(`${b}::${a}`, s);
    }
  }
  cache.sim = sim;
  return sim;
}

export function resetRecommenderCache() {
  cache = {};
}

export function contentSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  return getSimilarityMatrix().get(`${a}::${b}`) || 0;
}

// ---------------- Ranking helpers ----------------

function coursePopularity(db: ReturnType<typeof getDB>): Map<string, number> {
  const pop = new Map<string, number>();
  for (const e of db.enrollments) pop.set(e.courseId, (pop.get(e.courseId) || 0) + 2);
  for (const r of db.ratings) pop.set(r.courseId, (pop.get(r.courseId) || 0) + 1);
  for (const i of db.interactions) pop.set(i.courseId, (pop.get(i.courseId) || 0) + 0.5);
  return pop;
}

function courseRating(db: ReturnType<typeof getDB>): Map<string, number> {
  const map = new Map<string, { s: number; c: number }>();
  for (const r of db.ratings) {
    const cur = map.get(r.courseId) || { s: 0, c: 0 };
    cur.s += r.stars;
    cur.c += 1;
    map.set(r.courseId, cur);
  }
  const avg = new Map<string, number>();
  for (const [cid, v] of map) avg.set(cid, v.c ? v.s / v.c : 0);
  return avg;
}

export interface CourseSummary {
  id: string;
  title: string;
  subtitle?: string;
  desc: string;
  level: string;
  skills: string[];
  tags: string[];
  color: string;
  emoji: string;
  price: number;
  rating: number;
  ratingCount: number;
  enrollments: number;
  lessons: number;
  durationS: number;
}

export function summarizeCourse(c: Course): CourseSummary {
  const db = getDB();
  const rating = courseRating(db);
  const lessons = db.lessons.filter((l) => l.courseId === c.id);
  const durationS = lessons.reduce((s, l) => s + l.durationS, 0);
  const enrollments = db.enrollments.filter((e) => e.courseId === c.id).length;
  const r = rating.get(c.id) || 0;
  const rc = db.ratings.filter((x) => x.courseId === c.id).length;
  return {
    id: c.id,
    title: c.title,
    subtitle: c.subtitle,
    desc: c.desc,
    level: c.level,
    skills: c.skills,
    tags: c.tags,
    color: c.color,
    emoji: c.emoji,
    price: c.price,
    rating: Math.round(r * 10) / 10,
    ratingCount: rc,
    enrollments,
    lessons: lessons.length,
    durationS,
  };
}

// ---------------- Public recommendation endpoints ----------------

export function recommendForUser(userId: string, k = 12): string[] {
  const db = getDB();
  const enrolled = new Set(db.enrollments.filter((e) => e.userId === userId).map((e) => e.courseId));
  const viewed = new Set(
    db.interactions.filter((i) => i.userId === userId && ["view", "wishlist"].includes(i.event)).map((i) => i.courseId)
  );
  const history = new Set([...enrolled, ...viewed]);

  const pop = coursePopularity(db);

  // Cold start: no history -> popular courses
  if (history.size === 0) {
    return [...db.courses]
      .sort((a, b) => (pop.get(b.id) || 0) - (pop.get(a.id) || 0))
      .slice(0, k)
      .map((c) => c.id);
  }

  // Collaborative: co-occurrence (users enrolled in same course)
  const userCourses = [...enrolled];
  const coOccur = new Map<string, number>();
  for (const courseId of userCourses) {
    const otherUsers = db.enrollments.filter((e) => e.courseId === courseId && e.userId !== userId).map((e) => e.userId);
    for (const ou of otherUsers) {
      for (const oe of db.enrollments.filter((e) => e.userId === ou)) {
        if (!history.has(oe.courseId)) {
          coOccur.set(oe.courseId, (coOccur.get(oe.courseId) || 0) + 1);
        }
      }
    }
  }

  // Content-based: average similarity to history
  const contentScore = new Map<string, number>();
  for (const c of db.courses) {
    if (history.has(c.id)) continue;
    let sum = 0;
    let n = 0;
    for (const h of history) {
      sum += contentSimilarity(c.id, h);
      n++;
    }
    contentScore.set(c.id, n ? sum / n : 0);
  }

  const scored = db.courses
    .filter((c) => !history.has(c.id))
    .map((c) => {
      const collab = coOccur.get(c.id) || 0;
      const content = contentScore.get(c.id) || 0;
      const popularity = pop.get(c.id) || 0;
      const score = content * 1.2 + collab * 2.0 + Math.log1p(popularity) * 0.15;
      return { id: c.id, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, k).map((s) => s.id);
}

export function recommendSimilar(courseId: string, k = 8): string[] {
  const db = getDB();
  return db.courses
    .filter((c) => c.id !== courseId)
    .map((c) => ({ id: c.id, s: contentSimilarity(courseId, c.id) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, k)
    .map((x) => x.id);
}

export function recommendSkillGap(userSkills: string[], goalSkills: string[], k = 12): string[] {
  const db = getDB();
  const missing = goalSkills.filter((s) => !userSkills.some((u) => u.toLowerCase() === s.toLowerCase()));
  if (missing.length === 0) return [];
  const pop = coursePopularity(db);
  return db.courses
    .map((c) => {
      const overlap = c.skills.filter((s) => missing.some((m) => m.toLowerCase() === s.toLowerCase())).length;
      return { id: c.id, overlap, pop: pop.get(c.id) || 0 };
    })
    .filter((x) => x.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || b.pop - a.pop)
    .slice(0, k)
    .map((x) => x.id);
}

export function trending(k = 8): string[] {
  const db = getDB();
  const pop = coursePopularity(db);
  return [...db.courses].sort((a, b) => (pop.get(b.id) || 0) - (pop.get(a.id) || 0)).slice(0, k).map((c) => c.id);
}
