# Supabase Setup Guide — Mahesh Tone Photography

Follow these steps to provision and connect your Supabase backend.

---

## 1. Create a Supabase Project

1. Sign in to the [Supabase Dashboard](https://supabase.com/dashboard).
2. Click **New Project**, choose your organization, name it `mahesh-tone-photography`, choose a strong database password, and select the region closest to Satara/Mumbai (e.g., `ap-south-1`).
3. Wait for the database and services to finish provisioning.

---

## 2. Configure Environment Variables

Copy `.env.example` to `.env.local` in the project root:

```bash
cp .env.example .env.local
```

In your Supabase Dashboard, go to **Project Settings → API** and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Security Note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components or commit `.env.local` to Git.

---

## 3. Execute SQL Migrations

Run the migration scripts in `supabase/migrations/` in exact numeric order (`001` through `011`) inside the Supabase **SQL Editor** (or via the Supabase CLI):

1. `001_create_admin_users.sql`
2. `002_create_site_settings.sql`
3. `003_create_website_content.sql`
4. `004_create_services.sql`
5. `005_create_gallery_images.sql`
6. `006_create_gallery_videos.sql`
7. `007_create_inquiries.sql`
8. `008_enable_rls_policies.sql`
9. `009_storage_policies.sql`
10. `010_create_indexes.sql`
11. `011_seed_initial_data.sql`

If using the Supabase CLI:

```bash
supabase link --project-ref your-project-ref
supabase db push
```

---

## 4. Verify Storage Buckets & Policies

Migration `009_storage_policies.sql` automatically creates the four required buckets and attaches RLS storage policies:

| Bucket | Public Read | Size Limit | Allowed MIME Types |
| :--- | :--- | :--- | :--- |
| `gallery` | Yes | 10 MB | JPEG, PNG, WebP, AVIF |
| `branding` | Yes | 5 MB | JPEG, PNG, WebP, AVIF, SVG |
| `services` | Yes | 5 MB | JPEG, PNG, WebP, AVIF |
| `website-media` | Yes | 10 MB | JPEG, PNG, WebP, AVIF |

In **Storage → Buckets**, verify all four buckets are present. Only authenticated, active admins in `public.admin_users` can upload, update, or delete files.

---

## 5. Disable Public Signups & Create First Admin Account

Public admin registration is intentionally blocked:

1. In Supabase Dashboard, go to **Authentication → Providers → Email**.
   - Ensure **Enable Email provider** is ON.
   - Optionally disable **Allow new users to sign up** under **Authentication → Sign In / Up** so public users cannot create auth accounts directly.
2. Create the studio owner's auth account in **Authentication → Users → Add user → Create new user**:
   - Enter the admin email and a strong password, and check **Auto Confirm User**.
3. Copy the newly created user's **UUID** (`id`), then run this SQL in the **SQL Editor**:

```sql
INSERT INTO public.admin_users (id, full_name, email, role, is_active)
VALUES (
  'PASTE-AUTH-USER-UUID-HERE',
  'Mahesh Tone',
  'admin@example.com',
  'super_admin',
  TRUE
);
```

4. Sign in at `http://localhost:3000/admin/login`.

---

## 6. Verify Realtime Inquiry Notifications

Migration `008_enable_rls_policies.sql` adds `public.inquiries` to the `supabase_realtime` publication. Because `SELECT` RLS on `public.inquiries` requires `public.is_active_admin()`, only signed-in administrators receive live inquiry notifications; anonymous visitors receive zero rows.

---

## 7. Run Locally & Deploy

```bash
pnpm install
pnpm dev
```

For production deployment on Vercel:
1. Push the repository to GitHub/GitLab.
2. Import the project in Vercel and add the 4 environment variables from `.env.example` (set `NEXT_PUBLIC_SITE_URL` to your production domain).
3. In Supabase **Authentication → URL Configuration**, add your production domain and `https://your-domain.com/api/auth/callback` to **Redirect URLs**.
