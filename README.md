# Mahesh Tone Photography

Official website and studio management admin panel for **Mahesh Tone Photography** (Satara, Maharashtra, India) — 28 years of photography and videography experience.

---

## Architecture & Stack

- **Framework**: Next.js (App Router), React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, shadcn/ui primitives, Lucide React, Framer Motion
- **Forms & Validation**: React Hook Form, Zod
- **Charts**: Recharts (real database-driven inquiry analytics)
- **Backend**: Supabase PostgreSQL, Supabase Auth (`@supabase/ssr`), Supabase Storage, Supabase Realtime

### Project Structure

```text
├── src/
│   ├── actions/                # Server Actions (auth, gallery, content, inquiry, settings)
│   ├── app/
│   │   ├── (website)/          # Public 5-section minimal luxury photography website
│   │   ├── admin/              # Protected Admin Panel + Auth routes
│   │   ├── api/                # Upload, inquiry REST, and health route handlers
│   │   ├── robots.ts           # Dynamic robots.txt
│   │   └── sitemap.ts          # Dynamic sitemap.xml
│   ├── components/
│   │   ├── admin/              # Dashboard, Gallery, Videos, Content, Services, Messages, Settings
│   │   ├── gallery/            # Portfolio grid, category filter, lightbox, video modal
│   │   ├── ui/                 # Reusable shadcn/ui primitives
│   │   └── website/            # Header, Hero, About, Services, Contact, Footer, Mobile Bar
│   ├── hooks/                  # Realtime Supabase hooks
│   ├── lib/                    # Supabase clients, upload validation, rate limiting, YouTube parser
│   ├── services/               # Server-side Supabase data access & authorization guards
│   ├── types/                  # TypeScript database models
│   └── validations/            # Zod schemas
└── supabase/
    └── migrations/             # 11 sequential SQL migrations (schema, RLS, storage, indexes, seed)
```

---

## Getting Started

1. **Install dependencies**:
   ```bash
   pnpm install
   ```
2. **Configure Supabase**:
   Follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) to create your Supabase project, run migrations `001`–`011`, create your first admin user, and populate `.env.local`.
3. **Run development server**:
   ```bash
   pnpm dev
   ```
4. **Verify checks & production build**:
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm build
   ```

---

## Documentation

- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) — Step-by-step Supabase project, auth, storage, and deployment guide.
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Full table definitions, constraints, and RLS policies.
"# mahesh-tone-photography" 
"# mahesh-tone-photography" 
"# mahesh-tone-photography" 
"# mahesh-tone-photography" 
