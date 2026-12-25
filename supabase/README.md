# GreenDate Supabase backend

Phase 4 schema is live on the project below (applied 2026-12-18).

- `migrations/` — PostgreSQL schema, RLS policies and RPC functions (Phase 4+).
- `functions/` — Edge Functions for server-side logic that must not run in the browser.

Use a **separate Supabase project for GreenDate** so its database, credentials
and security policies stay isolated from any other project (e.g. CR Connect).
Never reuse another project's keys here, and never put the service-role key in
frontend code or in this repository.

## Live project (created 2026-12-18)

- Organization: RahMu (Free plan)
- Project: greendate
- Project ref: qvehqwibxfufkqkmjiok
- Project URL: https://qvehqwibxfufkqkmjiok.supabase.co
- Region: Southeast Asia (Singapore), ap-southeast-1
- Frontend keys live in `.env.local` / hosting env vars only — never in Git.
- Connection verified 2026-12-18: Supabase Auth API answered with the
  publishable key. Anonymous sign-ins enabled and live-tested (Phase 3).
- Phase 4 migrations applied 2026-12-18 via SQL Editor:
  `20261218000001_phase4_matching.sql` (tables `anonymous_sessions`,
  `waiting_queue`, `chat_rooms`, `chat_participants`, `blocks`; RLS;
  matching RPCs), `20261218000002_phase4_fixes.sql` (RLS helper +
  partner ended-state), `20261218000003_phase4_rls_grant.sql`
  (caller-only helper execute grant). Live multi-user test 10/10.
- The database password was Supabase-generated and is not stored in this
  repo; reset it from the Supabase dashboard if direct DB access is needed.

## Migrations applied

- Phase 4: `20261218000001` matching + `000002`/`000003` fixes (2026-12-18)
- Phase 5: `20261218000004` chat messages + reports
- Phase 6: `20261218000005` identity reveal consent
- Phase 7: `20261218000006` friendship
- Phase 8: `20261218000007` admin allowlist, sanctions, moderation log,
  retention cleanup, ban + link enforcement
- `20261218000008` faculty reviews
- `20261218000009` visit counter
- Voice notes: `20261225000010_voice_notes.sql` (chat_messages kind/audio
  columns, private `voice-notes` storage bucket + policies,
  `send_voice_message` RPC, cleanup also removes voice files).
  Apply via SQL Editor — applied date to be confirmed by owner.

## Make yourself admin (one time)

No admin is seeded. Sign in on the site once (anonymous session is fine),
copy your user id from Supabase **Authentication → Users**, then run in the
SQL Editor:

```sql
insert into public.admin_users(user_id, role) values ('<your-user-id>', 'admin');
```

Then `/admin` opens for that account. Schedule `cleanup_old_data()` (admin
RPC) periodically for the 30-day retention policy.
