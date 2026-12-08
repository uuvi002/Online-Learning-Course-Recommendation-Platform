"use client";

import { useEffect, useState } from "react";
import { Search, Filter } from "lucide-react";
import CourseCard, { CourseCardSkeleton, CourseSummary } from "@/components/CourseCard";
import { authHeaders } from "@/components/AuthProvider";
import { useAuth } from "@/components/AuthProvider";

const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

export default function CatalogPage() {
  const { token } = useAuth();
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [level, setLevel] = useState("");
  const [skill, setSkill] = useState("");
  const [results, setResults] = useState<CourseSummary[]>([]);
  const [facets, setFacets] = useState<{ levels: string[]; skills: string[]; tags: string[] }>({ levels: LEVELS, skills: [], tags: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (debounced) params.set("q", debounced);
    if (level) params.set("level", level);
    if (skill) params.set("skill", skill);

    fetch(`/api/search?${params}`, { headers: authHeaders(token) })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setResults(d.results || []);
        setFacets(d.facets || { levels: LEVELS, skills: [], tags: [] });
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debounced, level, skill, token]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">Explore courses</h1>
      <p className="mt-1 text-slate-500">Search by keyword, level, or skill. Typo-tolerant, instant results.</p>

      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search courses, skills, tags…"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm shadow-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm shadow-sm outline-none focus:border-indigo-400"
          >
            <option value="">All levels</option>
            {facets.levels.map((l) => (
              <option key={l} value={l}>
                {l[0] + l.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm shadow-sm outline-none focus:border-indigo-400"
          >
            <option value="">All skills</option>
            {facets.skills.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {loading ? "Searching…" : `${results.length} course${results.length === 1 ? "" : "s"} found`}
      </p>

      {loading ? (
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed bg-white p-12 text-center">
          <p className="text-4xl">🔍</p>
          <p className="mt-3 font-semibold text-slate-700">No courses found</p>
          <p className="text-sm text-slate-500">Try a different keyword or clear your filters.</p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {results.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      )}
    </div>
  );
}
