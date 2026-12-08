import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import AuthProvider from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "LearnHub — Online Learning & Course Recommendations",
  description: "A full-stack online learning platform with a hybrid course recommender.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <footer className="border-t bg-white py-8 text-center text-sm text-slate-500">
            <p className="font-semibold text-slate-700">LearnHub</p>
            <p className="mt-1">Online Learning &amp; Course Recommendation Platform · Full-stack demo</p>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
