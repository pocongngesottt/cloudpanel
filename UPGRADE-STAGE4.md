# Upgrade instructions — CloudPanel Stage 4

The Stage 4 archive adds CRUD pages and server actions. The Prisma data model is unchanged from Stage 3, so no new migration is required for this milestone.

## Safely update an existing Stage 3 folder

1. Make a backup of the current `cloud-panel` folder.
2. Extract `cloud-panel-stage4.zip` into the existing project directory and allow source files to be merged/overwritten.
3. Keep your existing `.env.local` file. It is intentionally not included in the archive.
4. Keep your existing `prisma/migrations` directory. It is intentionally not included in the archive; those are your local migration history files.
5. Keep your current MySQL data. Do not run `prisma migrate reset` or drop the `cloudpanel` database.
6. Run:

```powershell
npm install
npm run db:generate
npm run db:check
npm run dev
```

Because Stage 4 does not change `prisma/schema.prisma`, `npm run db:migrate` is not needed for this update. Run a migration only when the schema changes in a future milestone.

## Routes to test

- `/websites`
- `/domains`
- `/databases`
- `/ftp-accounts`

Test all four routes with an Admin account and a User account. Verify that a User can only see and mutate their own resources.

Hosting database and FTP forms store metadata only. They do not provision external MySQL users/databases or Linux FTP users yet.
