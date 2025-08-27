export const metadata = {
  title: "Supabase WebApp",
  description: "Assignment-ready Next.js + Supabase app",
};

import "./../styles/globals.css";
import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <nav className="sticky top-0 z-10 backdrop-blur border-b border-white/10 bg-black/20">
          <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="font-semibold">Supabase WebApp</Link>
            <div className="space-x-3 text-sm">
              <Link href="/login">Login</Link>
              <Link href="/signup">Sign up</Link>
              <Link href="/dashboard">Dashboard</Link>
            </div>
          </div>
        </nav>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="mt-16 py-10 text-center text-xs opacity-70">
          Built for the assignment — Next.js + Supabase
        </footer>
      </body>
    </html>
  );
}
