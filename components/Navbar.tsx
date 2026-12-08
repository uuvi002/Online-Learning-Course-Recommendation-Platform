"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, GraduationCap, User, LogOut, Sparkles } from "lucide-react";
import { useAuth } from "./AuthProvider";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/catalog", label: "Catalog", icon: Compass },
  { href: "/profile", label: "My Learning", icon: GraduationCap },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, token, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
            <Sparkles size={18} />
          </span>
          <span className="text-lg font-extrabold tracking-tight">LearnHub</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {links.map((l) => {
            const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <l.icon size={16} />
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-1 pr-3 hover:bg-slate-200"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                  {(user.name || "U").slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[90px] truncate text-sm font-medium">{user.name}</span>
              </Link>
              <button
                onClick={logout}
                title="Log out"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <User size={16} />
              Sign in
            </Link>
          )}
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t px-4 py-1.5 sm:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${
              pathname === l.href ? "bg-indigo-50 text-indigo-700" : "text-slate-600"
            }`}
          >
            <l.icon size={14} />
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
