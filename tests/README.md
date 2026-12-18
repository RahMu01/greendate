# GreenDate tests

Automated tests arrive with the features they cover:

- Phase 2: landing page rendering, responsive behaviour.
- Phase 3: anonymous session creation.
- Phase 4: `matching-live.mjs` — live multi-user test against the real
  Supabase project (scenarios A/B/D/E). Run: `node tests/matching-live.mjs`
  (reads `.env.local`). Result 2026-12-18: **10/10 PASS** — A+B match in one
  room, C waits alone and cannot read their room (RLS), disconnect shows
  "ended" to the partner, rematch goes to C not B, cancel returns to idle,
  blocked pair never matches.
- Phase 5: `chat-live.mjs` — send/reply/history, duplicate dedupe,
  outsider read/send denial, direct-insert denial, report, block.
  Result 2026-12-18: 11/12; realtime socket unreachable from the test
  sandbox (transport blocked), publication verified enabled in the
  dashboard, and the app has a 3s polling fallback for dropped sockets.
- Phase 6-8: `reveal-friends-live.mjs` — reveal consent (chosen fields
  only, accepting never reveals accepter, revoke), outsider identity
  denial, mutual friendship, link guard, non-admin denial.

No test is marked passed unless it has actually been executed.
