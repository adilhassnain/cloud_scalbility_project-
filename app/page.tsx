import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold">Cloud Web App — Supabase Backend</h1>
      <p className="opacity-80">
        This is a simple website that demonstrates authentication, role-based dashboards,
        a REST API, data storage, and optional media uploads using Supabase.
      </p>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="card">
          <h3 className="font-semibold mb-2">1) Auth</h3>
          <p className="opacity-80 text-sm">Email/password auth with role-based access (user/admin).</p>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-2">2) REST API</h3>
          <p className="opacity-80 text-sm">/api/items implements GET & POST with basic caching.</p>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-2">3) Storage</h3>
          <p className="opacity-80 text-sm">Supabase database + optional object storage for images.</p>
        </div>
      </div>

      <div className="space-x-3">
        <Link href="/signup" className="btn">Get Started</Link>
        <Link href="/dashboard" className="btn">Open Dashboard</Link>
      </div>
    </div>
  )
}
