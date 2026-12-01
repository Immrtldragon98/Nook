# Nook · Cozy Dusk

The activity feed now shares a single PlanCard with Dine and My Trips. Create
opens a bottom sheet over the current tab. Profile includes the QR pass, safety
centre, connections/scanner, profile editing and account controls. All UI
component modules, including authentication, stay below 200 lines.

## Run and review

- `npm ci`
- `npm run check`
- `npm test`
- `npm start` for the authenticated app.
- `EXPO_PUBLIC_NOOK_PREVIEW=1 npm run start -- --web` for labelled sample data.
- `EXPO_PUBLIC_NOOK_PREVIEW=1 npx expo export --platform web --output-dir dist-preview`
  produces a static design-review preview. Never set this flag for the live web app.
  Native release builds ignore this flag and require authentication.

The preview has no live account effects. Its host names, verification and safety
scores are fixtures. Live profiles read server verification; safety scores show
“no ratings yet” until a real plan-host rating source exists.

## Required database rollout

For an existing installation apply these patches in order:

1. `supabase/patches/audit_fixes.sql`
2. `supabase/patches/cozy_dusk_ui.sql`

Fresh databases use `supabase/schema.sql`, which includes both patches. The new
patch is safe to reapply. Coordinate the client update with the migration:
revoking direct venue reads intentionally makes legacy clients' `select('*')`
queries fail. New clients explicitly select public fields and use a guarded RPC
for approved guests' meeting points. Hosts can set or replace a private meeting
point from their hosted plan. Blocking revokes venue visibility too.

New plans count the host within the 3–6 person group. Existing plans retain their
previous guest-capacity interpretation. Hosts approve guests in My Trips; members
can withdraw, which frees a seat and revokes venue access. Women-only eligibility
uses server trust assertions rather than self-declared profile metadata.

QR rotation uses the server clock, expires tokens after 15 minutes, and invalidates
the previous token. The scanner creates a connection request; it never treats a
pass as verified identity or automatically accepts a connection.

## Verification and release limits

TypeScript, React interaction tests, SQLite/reminder tests and PostgreSQL/PGlite
regressions cover UI transitions and database permissions. Android/iOS JavaScript
exports validate native module resolution; these do not replace installed-device
checks for cutouts, keyboard behavior, camera scanning or QR readability.

The connected Supabase account does not have access to Nook's configured project
`wjuwshaexqigxlzmtnkz`. The live migration has not been applied. Do not merge/release
the new authenticated client until the migration can be applied and verified.
The private hosted preview is independent of that live database. Browser visual
QA is pending because the preview's owner-only sign-in gate blocks this session.
