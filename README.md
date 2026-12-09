# CloudPanel — Hosting Control Panel

CloudPanel is a cPanel-inspired hosting management panel built with Next.js App Router, TypeScript, Tailwind CSS 4, Prisma ORM 7, MySQL, and Lucide icons. The public marketing landing page is available at `/`; the authenticated control panel is available at `/dashboard`.

## Milestones

### Milestone 1 — Dashboard UI
- Public, responsive marketing landing page at `/` with feature overview, product preview, use cases, FAQ, and sign-in CTAs.
- Authenticated hosting dashboard at `/dashboard` with responsive navigation.
- Server metrics remain illustrative until the Linux monitoring agent is connected.

### Milestone 2 — Authentication and roles
- Sign-in/sign-out and an eight-hour signed HTTP-only session cookie.
- `ADMIN` and `USER` roles.
- Protected dashboard and hosting routes.
- Session role and active status are refreshed from MySQL on protected requests.

### Milestone 3 — MySQL + Prisma ORM
- Prisma ORM 7 with the MariaDB driver adapter for MySQL/MariaDB.
- MySQL schema for users, servers, websites, domains, hosting databases, FTP accounts, and activity logs.
- Seed creates/updates the initial Admin and User accounts from `.env.local`.

### Milestone 4 — Hosting CRUD
- Website CRUD, including primary domain creation and document-root metadata.
- Domain CRUD with a single-primary-domain rule per website.
- Hosting database metadata CRUD.
- FTP account metadata CRUD.
- Admin can manage all users' resources; User can only manage resources owned by their account.
- Server-side ownership checks on every mutation; activity logs written within the same transaction.
- Dashboard website list and database count are read from MySQL.

**Provisioning is not included in Milestone 4:** website CRUD does not create directories or Nginx virtual hosts; domain CRUD does not update registrar DNS; database records do not execute `CREATE DATABASE` / `CREATE USER`; FTP records do not create Linux/FTP users. These later operations must be performed by a narrowly scoped, audited Linux provisioning service. Do not expose arbitrary shell commands to browser actions.

## Requirements

- Node.js 20.19+ (Node.js 22 LTS or 24 LTS recommended for Prisma 7).
- npm 10+.
- MySQL 8 or a compatible MariaDB server.

## 1. Install dependencies

```powershell
npm install
```

## 2. Create the database and application user

Run this SQL as a MySQL administrator in HeidiSQL, MySQL Workbench, or a MySQL terminal. Replace the example password with a strong secret:

```sql
CREATE DATABASE IF NOT EXISTS cloudpanel
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'cloudpanel_user'@'127.0.0.1'
  IDENTIFIED BY 'REPLACE_WITH_A_STRONG_DB_PASSWORD';

GRANT ALL PRIVILEGES ON cloudpanel.*
  TO 'cloudpanel_user'@'127.0.0.1';

CREATE DATABASE IF NOT EXISTS cloudpanel_shadow
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

GRANT CREATE, ALTER, DROP, INDEX, REFERENCES ON cloudpanel_shadow.*
  TO 'cloudpanel_user'@'127.0.0.1';

FLUSH PRIVILEGES;
```

If the application account already exists, use `ALTER USER` to update its password; `CREATE USER IF NOT EXISTS` does not reset an existing password. Keep MySQL bound to localhost/private networking.

## 3. Configure `.env.local`

Copy `.env.example` to `.env.local`. Use the same password in both database URLs. URL-encode reserved characters in the password (`@`, `#`, `%`, `/`, `:` and similar). Do not commit `.env.local` or share its contents.

```env
DATABASE_URL="mysql://cloudpanel_user:URL_ENCODED_PASSWORD@127.0.0.1:3306/cloudpanel"
SHADOW_DATABASE_URL="mysql://cloudpanel_user:URL_ENCODED_PASSWORD@127.0.0.1:3306/cloudpanel_shadow"
```

Keep a random `SESSION_SECRET` of at least 32 characters and the Admin/User seed settings. Generate scrypt password hashes with:

```powershell
npm run auth:hash -- "A-strong-admin-password"
npm run auth:hash -- "A-strong-user-password"
```

Store the generated hashes in `.env.local` using the literal-dollar escaping expected by Next.js dotenv loading. The seed script normalizes escaped separators before writing to MySQL. Never store plaintext account passwords in the database.

## 4. Generate Prisma Client and migrate

```powershell
npm run db:generate
npm run db:migrate -- --name init
```

`SHADOW_DATABASE_URL` points to a separate disposable database used by `prisma migrate dev`. Never point it at the primary `cloudpanel` database. The configured account needs migration privileges on the primary database and the required DDL privileges on the shadow database.

## 5. Seed initial accounts and verify

```powershell
npm run db:seed
npm run db:check
```

The seed command upserts the configured Admin and User accounts by email. If you update a seed hash in `.env.local`, run `npm run db:seed` again.

## 6. Run CloudPanel

```powershell
npm run dev
```

Open <http://localhost:3000> for the public landing page, <http://localhost:3000/login> to sign in, and <http://localhost:3000/dashboard> for the protected dashboard after authentication.

## Public and authenticated routes

- `/` — public CloudPanel marketing landing page.
- `/login` — sign-in page.
- `/dashboard` — authenticated dashboard (protected by the `(panel)` route-group layout).

## Hosting CRUD routes

- `/websites` — create, list, edit, delete websites; creating a website also creates its primary domain record.
- `/domains` — create, list, edit, delete domains and choose the primary domain for a website.
- `/databases` — maintain hosting database name/user/host metadata.
- `/ftp-accounts` — maintain FTP username/root-directory metadata.

All mutations run as server actions. A `USER` can only access records whose owner is their own user ID. An `ADMIN` can access all resource records and can assign new resources to active users. Relations are checked on the server, not by trusting form fields.

### Important limitations

- Website `documentRoot` is metadata only; no directory or Nginx virtual host is created yet.
- Domain status is metadata only; no DNS registrar changes are made.
- Hosting database name/user are metadata only; no external database/user is provisioned and no password is stored.
- FTP username/root path are metadata only; no Linux account or FTP daemon configuration is created and no FTP password is collected.
- CPU, RAM, disk, bandwidth, and server uptime cards remain demo/illustrative until a Linux monitoring agent is implemented.

## Useful commands

```powershell
npm run db:generate
npm run db:migrate -- --name change_name
npm run db:deploy
npm run db:seed
npm run db:check
npm run db:studio
npm run build
```

## Linux deployment notes

On the Linux VPS, configure production `DATABASE_URL`, `SHADOW_DATABASE_URL` only if you need development migration tooling there, and `SESSION_SECRET` via protected environment configuration. Apply committed migrations with `npm run db:deploy`, seed only when intentionally provisioning the initial accounts, build with `npm run build`, then run behind Nginx. Do not expose MySQL port 3306 publicly. Do not deploy `prisma migrate dev` to production.
