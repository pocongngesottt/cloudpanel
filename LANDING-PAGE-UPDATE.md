# CloudPanel — Public Landing Page Update

This update adds a public marketing page and separates it from the authenticated hosting dashboard.

## Routes after this update

- `/` — public CloudPanel marketing landing page.
- `/login` — sign-in page.
- `/dashboard` — authenticated hosting dashboard.
- `/websites`, `/domains`, `/databases`, `/ftp-accounts` — authenticated hosting CRUD pages.

## Apply to an existing Stage 4 project

1. Back up the project folder, especially `.env.local` and `prisma/migrations/`.
2. Extract `cloud-panel-landing-update.zip` into the existing project root and overwrite the included source files.
3. Remove the old dashboard route if it still exists. This is important because route groups do not change URL paths:

   ```powershell
   Remove-Item '.\app\(panel)\page.tsx' -Force -ErrorAction SilentlyContinue
   ```

4. Keep the new dashboard page at `app/(panel)/dashboard/page.tsx`.
5. Keep your existing `.env.local`, MySQL database, and `prisma/migrations/` directory. This update does not change the Prisma schema, so no database migration is required.
6. Restart the development server:

   ```powershell
   # Stop the running server with Ctrl + C
   Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
   npm run dev
   ```

## What changed

- Added a responsive Indonesian landing page with hero section, product interface preview, features, usage flow, Admin/User sections, package profiles, FAQ, and sign-in calls to action.
- Moved the authenticated dashboard route from `/` to `/dashboard`.
- Updated the login action and authenticated login page to redirect to `/dashboard`.
- Updated dashboard navigation to use `/dashboard`.
- Updated page metadata and project documentation.

## Product and pricing accuracy

The Personal, Business, and Agency cards are illustrative package profiles, not active billing plans. No prices, storage quotas, bandwidth quotas, payments, or public registration are activated by this update. The landing page also states that Linux provisioning is a later integration milestone; current hosting CRUD manages MySQL metadata.

## Dependencies and database

No new npm dependency was added. No Prisma schema or database migration was changed.
