# SQL migration security review

- **Date:** 2026-11-30
- **Scope:** `supabase/migrations/20261130000100_initial_schema.sql`
- **Method:** Full read-only review of the migration and this report. No SQL was executed and no connection to Supabase was made.
- **Verdict:** **NON PRÊT À EXÉCUTER** until the migration's non-idempotent policy and trigger creation are corrected.

## Findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | `supabase/migrations/20261130000100_initial_schema.sql` | 94–99 | `profile_private_admin_manage` is created without first dropping an existing policy. A second run fails with a duplicate-policy error. | 10/10 |
| 2 | 🟡 MEDIUM | `supabase/migrations/20261130000100_initial_schema.sql` | 101–103 | `profile_private_updated_at` is created without first dropping an existing trigger. A rerun that reaches this statement fails with a duplicate-trigger error. | 10/10 |

**Recommended corrections:** add `DROP POLICY IF EXISTS` before recreating the policy and `DROP TRIGGER IF EXISTS` before recreating the trigger. Re-review before applying the migration.

## Security and consistency checks

- No blocking PostgreSQL/Supabase syntax issue was identified for a first run on a clean schema.
- The `admin_users` singleton constraint permits at most one administrator; `user_id` is unique and references `auth.users`.
- `is_admin()` uses `SECURITY DEFINER`, an empty pinned `search_path`, and qualified references. Its lookup of `admin_users` does not recurse through that table's RLS policy.
- RLS is enabled on all six tables: `admin_users`, `projects`, `profile`, `profile_private`, `skills`, and `experiences`.
- `profile_private` stores `location` and `cv_url`; it revokes table privileges from `anon` and its authenticated policy permits operations only when `public.is_admin()` is true. No public read path to those private profile fields was identified.
- `profile.email` is readable by `anon`. `experiences.location` is also readable for published experiences. Confirm that these are intended public fields.
- Other published portfolio content is publicly readable, while write policies require the administrator check.
- The previous version of this report incorrectly described `profile.location` and `profile.cv_url` as public, counted only five tables, and stated the migration was rerunnable. The current schema separates those private fields into `profile_private` and defines six tables; the policy and trigger above make the migration non-rerunnable as written.

## Scope limitations

This review did not execute SQL, test a live Supabase project, or validate behavior against an existing database state.
