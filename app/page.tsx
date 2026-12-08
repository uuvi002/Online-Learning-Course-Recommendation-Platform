"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Sparkles, TrendingUp, Target } from "lucide-react";
import CourseCard, { CourseCardSkeleton, CourseSummary } from "@/components/CourseCard";
import { useAuth } from "@/components/AuthProvider";
import { authHeaders } from "@/components/AuthProvider";

type Slot = { title: string; subtitle: string; icon: any; key: string };

export default function Home() {
  const { user, token } = useAuth();
  const [forYou, setForYou] = useState<CourseSummary[] | null>(null);
  const [trending, setTrending] = useState<CourseSummary[] | null>(null);
  const [skillGap, setSkillGap] = useState<CourseSummary[] | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const h = authHeaders(token);

      const [fy, tr] = await Promise.all([
        fetch(`/api/recommend?type=user`, { headers: h }).then((r) => r.json()),
        fetch(`/api/recommend?type=trending`).then((r) => r.json()),
      ]);

      if (!active) return;
      setForYou(fy.items || []);
      setTrending(tr.items || []);

      if (user) {
        const sg = await fetch(`/api/recommend?type=skillgap`, { headers: h }).then((r) => r.json());
        if (active) setSkillGap(sg.items || []);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [token, user]);

  const slots: Slot[] = [
    { key: "you", title: "Recommended for you", subtitle: user ? `Personalized for ${user.name}` : "Popular picks for new learners", icon: Sparkles },
    { key: "trending", title: "Trending now", subtitle: "Most popular with our students", icon: TrendingUp },
  ];
  if (skillGap && skillGap.length > 0) {
    slots.push({ key: "gap", title: "Close your skill gaps", subtitle: "Based on your learning goals", icon: Target });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 p-8 text-white md:p-12">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl font-extrabold leading-tight md:text-5xl">
            {user ? `Welcome back, ${user.name.split(" ")[0]} 👋` : "Learn anything. Anywhere."}
          </h1>
          <p className="mt-3 text-lg text-indigo-100">
            Personalized course recommendations powered by a hybrid recommender. Enroll, watch lessons, take quizzes, and earn certificates.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/catalog"
              className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-black shadow hover:bg-indigo-50"
              style={{ color: "#000000" }}
            >
              <Compass size={18} /> Browse catalog
            </Link>
            {!user && (
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-xl bg-indigo-800/50 px-5 py-3 font-semibold text-white ring-1 ring-white/40 hover:bg-indigo-800/70"
              >
                Get personalized picks
              </Link>
            )}
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
      </section>

      {slots.map((slot) => {
        const data = slot.key === "you" ? forYou : slot.key === "trending" ? trending : skillGap;
        if (!data) return null;
        return (
          <section key={slot.key} className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold">
                  <slot.icon size={20} className="text-indigo-600" /> {slot.title}
                </h2>
                <p className="text-sm text-slate-500">{slot.subtitle}</p>
              </div>
              <Link href="/catalog" className="text-sm font-semibold text-indigo-600 hover:underline">
                See all →
              </Link>
            </div>
            {data.length === 0 ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <CourseCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {data.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
