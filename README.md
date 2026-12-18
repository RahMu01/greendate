# GreenDate

**Strangers Today. Connections Tomorrow.**

Anonymous university social networking and random chat for the Green University
of Bangladesh (GUB) community. Open the website → start chat → meet a stranger
anonymously → reveal identity only by mutual, per-field consent → connect.

- No mandatory registration, student ID, or university email.
- GUB-focused, but users are **not** represented as verified GUB students.
- Original branding and implementation; not affiliated with Green University.

## Status

**Phases 1-8 built; live tests in `tests/`.** Landing page, instant
anonymous access (mascot + nickname, no registration), atomic
server-controlled matching (exactly two strangers, blocks respected, no
immediate rematch), realtime chat with typing indicator, text-only safe
rendering, rate/spam/link guards and a polling fallback, identity reveal
with per-direction per-field consent (private by default, revocable),
mutual-consent friendship, optional email account linking, report/block,
and an admin-allowlist moderation dashboard with logged actions and
30-day retention cleanup. Row Level Security protects every table; all
writes go through server RPCs. No online counts are ever faked.

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | React 19, TypeScript (strict), Vite 8, Tailwind CSS v4, Lucide React, React Router 7 |
| Backend | Supabase (PostgreSQL, Auth, Realtime, Edge Functions) |
| Hosting (planned) | Vercel (frontend) + Supabase (backend) |

## Run locally

Requirements: Node.js LTS (developed on Node 24) and npm.

```bash
cd greendate
npm install
cp .env.example .env.local   # then fill in your Supabase values (below)
npm run dev                  # http://localhost:5173
```

Other commands:

```bash
npm run typecheck   # TypeScript, no emit
npm run build       # typecheck + production build into dist/
npm run preview     # serve the production build locally
npm run lint        # oxlint
```

The app runs without Supabase values too — it shows an honest
"Not connected yet" state instead of pretending.

## Connect Supabase (separate GreenDate project)

GreenDate must use its **own** Supabase project, isolated from any other
project's database, credentials and policies.

1. Go to [supabase.com](https://supabase.com) → **New project** → name it
   `greendate`, choose a strong database password and the region closest to
   Bangladesh (e.g. Singapore).
2. In the project: **Project Settings → API** → copy the **Project URL** and
   the **anon / publishable key**.
3. Put them in `.env.local` (never commit this file):

   ```env
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon-or-publishable-key>
   ```

4. Restart `npm run dev`. The home page status card should switch to
   "Connected" — it verifies the Auth API answers, without creating users.
5. **Never** put the `service_role` / secret key in frontend code, in a
   `VITE_` variable, or in Git. The anon key is safe in the browser only
   because Row Level Security (Phase 4) protects every table.

Anonymous sign-in (**Authentication → Providers → Anonymous**) must be ON for
START CHAT to work. Abuse protections (captcha/rate limits) are hardened in
Phase 8; anonymous users should be cleaned up periodically (Phase 4+).

## Project structure

```text
greendate/
├── public/                 # logo.svg, avatars/
├── src/
│   ├── components/         # common/ chat/ matching/ identity/ layout/
│   ├── pages/              # route screens
│   ├── hooks/ contexts/    # React state & logic
│   ├── services/           # business logic (matching, chat, reveal…)
│   ├── lib/                # env.ts, supabase.ts client
│   ├── types/ utils/ styles/
│   ├── App.tsx             # routes
│   └── main.tsx
├── supabase/
│   ├── migrations/         # schema + RLS + RPC (Phase 4+)
│   └── functions/          # Edge Functions
├── tests/
├── .env.example
└── README.md
```

## Roadmap (approval after each phase)

1. **Foundation** — setup, dependencies, env, Supabase client. ✅
2. **Design system, landing page, navigation, responsive UI, themes.** ✅
3. **Anonymous authentication and temporary sessions (mascot + nickname).** ✅
4. **Database schema, RLS, atomic server-controlled matching engine.** ✅
5. **Realtime chat and connection lifecycle (typing, next, disconnect).** ✅
6. **Identity reveal with separate per-direction, per-field consent.** ✅
7. **Friendship and optional account linking.** ✅
8. **Safety, moderation and protected admin dashboard.** ✅
9. **Automated testing and security verification (live multi-user tests).** ✅
10. Production deployment (Vercel + Supabase) and launch. ← current

## Security notes

- Secrets live only in `.env.local` / hosting env vars; `.gitignore` blocks
  every `.env*` file except `.env.example`.
- Matching, reveal permissions and moderation will be enforced server-side
  (PostgreSQL transactions/RPC + RLS), never by frontend code alone.
- Chat messages will always render as text, never raw HTML.

## Deploy to Vercel (Phase 10)

1. Push this repo to GitHub, then in Vercel: **Add New → Project → import
   the repo** (`vercel.json` already sets Vite build + SPA rewrites).
2. Environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
   (publishable key only — never the secret/service-role key).
3. Deploy, then in Supabase **Authentication → URL Configuration** add the
   Vercel domain to Site URL / Redirect URLs (needed for email linking).
4. Custom domain (optional): Vercel → Settings → Domains, then update the
   Supabase redirect URLs again.
