# Supabase WebApp (Next.js)

A simple, assignment-ready **website + backend** using **Next.js (App Router)** and **Supabase**:

- Email/password **Authentication**
- **Role-based** access: `admin` & `user`
- **REST API** at `/api/items` with GET/POST and basic **caching**
- **Database** tables with **Row Level Security** policies
- Optional **object storage** for uploads (via Supabase Storage)

## 1) Prerequisites
- Node.js 18+ and pnpm/npm/yarn
- Supabase account + project

## 2) Setup Supabase

### 2.1 Create a project
- Go to Supabase, create a new project
- Get the **Project URL**, **Anon Key**, and **Service Role Key**

### 2.2 Run SQL (Schema & Policies)
In the **SQL editor**, run the contents of `supabase/schema.sql`.

This creates:
- `profiles` (stores user role)
- `profiles_view` (convenience view for email/role)
- `items` (user created items)
- Row Level Security policies for both tables

> Make one user an admin: after they sign up once, set their role:
>
> ```sql
> update profiles set role = 'admin' where id = '<that-user-id>';
> ```

### 2.3 (Optional) Storage
Create a bucket named `uploads` if you plan to store files.

## 3) Configure Environment

Create `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=...your supabase url...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...your anon key...
SUPABASE_SERVICE_ROLE=...your service role key...
```

> Note: `SUPABASE_SERVICE_ROLE` is **server-only**. Do not expose it on the client.

## 4) Install & Run

```bash
npm install
npm run dev
# open http://localhost:3000
```

- Sign up a test user.
- After first sign in, a `profiles` row is auto-created via trigger.
- Visit **/dashboard** to add & view items.
- The **/api/items** endpoint enforces RLS using your JWT.
- Caching TTL: 60 seconds (see `app/api/items/route.ts`).

## 5) Deploy

### Vercel (recommended)
- Push to GitHub.
- Import the repo on Vercel.
- Add env vars:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE` (server only)
- Deploy.

### Custom Domain / Dynamic DNS
- Point a custom domain to Vercel (CNAME to your Vercel domain).
- This satisfies “dynamic DNS routing” (provider-level Anycast + edge).

## 6) Testing
- Use Postman to call `GET /api/items` and `POST /api/items`
  - Send `Authorization: Bearer <access_token>` header (from Supabase session).
- Verify admin can see all items; regular user only sees theirs.

## 7) Slides & Demo (Tips)
- Architecture diagram: Browser → Next.js → /api/items → Supabase (Auth/DB/Storage)
- Show Supabase Auth (users) & DB console updates live.
- Mention caching & RLS in your scalability slide.
