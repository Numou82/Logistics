# Procurement & Store Management System

A React + Vite starter with three role-specific workspaces, sample data, and an optional Supabase backend.

## Run locally

1. Install Node.js 20+.
2. Extract this ZIP and open the folder in VS Code.
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL shown by Vite.

## Demo mode

Leave `.env` unset to use local sample data.

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin@12345` |
| Purchase | `purchase01` | `Purchase@12345` |
| Store | `store01` | `Store@12345` |

Demo mode is for preview only. Changes are held in browser memory and reset on refresh. It is not secure production authentication.

## Connect Supabase

1. Create a Supabase project.
2. Copy `.env.example` to `.env`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Run `supabase/schema.sql` in the Supabase SQL Editor.
5. Create users in Supabase Authentication, then provision matching `profiles` rows using a trusted server-side Admin workflow.
6. Never expose the `service_role` key in the frontend.

The browser app detects Supabase configuration and uses Supabase email/password authentication. The SQL schema enables RLS and defines role-scoped policies. For production, finish the trusted user-provisioning Edge Function, server-side audit triggers, password reset email flow, import validation, and full CRUD screens before deployment.

## Included starter screens

- Secure-style login UI with show/hide password and role-based dashboard routing.
- Admin, Purchase, and Store sidebars.
- Admin user management demo screen.
- Sample Store Orders, Supplier Master, and Item Master.
- Manual Store Order form.
- Comparison sample screen.
- Master data upload file picker placeholder.
- Activity log and settings placeholders.
- Supabase schema with RLS policies and Realtime publication.

## Important production notes

- Demo credentials are public sample credentials. Replace them before any deployment.
- Do not store passwords in `profiles` or client-side code.
- User creation/password reset must be performed through Supabase Auth using a protected Edge Function or trusted backend.
- Add rate limiting / CAPTCHA and configure session timeout in the backend.
- The sample UI uses in-memory demo data. Supabase-connected production data operations still need to be wired to every screen and validated with real role accounts.
- Review and test every RLS policy before putting business data into the system.
