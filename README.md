# CloudPanel — Hosting Control Panel

CloudPanel is a cPanel-inspired hosting control panel starter built with Next.js App Router, TypeScript, Tailwind CSS 4, and Lucide icons.

## Milestones

### Milestone 1 — Dashboard UI
- Responsive hosting dashboard with website list and Add Website UI.
- Illustrative server metrics and activity cards (not live Linux metrics yet).

### Milestone 2 — Authentication and roles
- Sign-in/sign-out and an eight-hour signed HTTP-only session cookie.
- `ADMIN` and `USER` roles.
- Protected dashboard route.
- Initial credentials are configured in `.env.local` and copied into MySQL by the seed script.

### Milestone 3 — MySQL + Prisma ORM
- Prisma ORM 7 with the official MariaDB driver adapter for MySQL/MariaDB.
- MySQL schema for users, servers, websites, domains, hosting databases, FTP accounts, and activity logs.
- Login reads the account from MySQL. Session role and active status are refreshed from MySQL on each protected request.
- `db:seed` creates/updates the initial Admin and User accounts from environment variables.
- Successful login creates an audit-log entry.

**Still not implemented:** hosting resource provisioning, file operations, live CPU/RAM/storage collection, actual database-user provisioning, FTP provisioning, DNS changes, SSL issuance, firewall changes, and persistent UI CRUD. Those are later milestones and must run through narrowly scoped, audited server-side services—not arbitrary shell commands from the browser.

## Requirements

- Node.js 20.19+ (Node.js 22 LTS or 24 LTS recommended for Prisma 7).
- npm 10+.
- MySQL 5.6+ or a compatible MariaDB server.

## 1. Install dependencies

```powershell
npm install
```

If updating an existing Stage 2 checkout, this installs Prisma 7, its MySQL adapter, dotenv, and tsx.

## 2. Create the MySQL database and application account

Run this SQL in phpMyAdmin, MySQL Workbench, or a MySQL administrative terminal. Replace the example password with a strong password of your own:

```sql
CREATE DATABASE IF NOT EXISTS cloudpanel
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'cloudpanel_user'@'127.0.0.1'
  IDENTIFIED BY 'REPLACE_WITH_A_STRONG_DB_PASSWORD';

GRANT ALL PRIVILEGES ON cloudpanel.*
  TO 'cloudpanel_user'@'127.0.0.1';

FLUSH PRIVILEGES;
```

For a MySQL server running on another machine, create a narrowly scoped account for that application's host instead of opening the account to `%` unnecessarily.

## 3. Configure `.env.local`

Copy `.env.example` to `.env.local`, then keep the existing Stage 2 `SESSION_SECRET` and seed account values. Set a real `DATABASE_URL`:

```env
DATABASE_URL="mysql://cloudpanel_user:URL_ENCODED_DB_PASSWORD@127.0.0.1:3306/cloudpanel"
```

URL-encode reserved characters in the database password (for example `@`, `#`, `%`, `/`, and `:`). Do not commit `.env.local` or share its contents.

The `ADMIN_PASSWORD_HASH` and `USER_PASSWORD_HASH` values are the scrypt hashes created by:

```powershell
npm run auth:hash -- "YourAdminPasswordAtLeast12Chars"
npm run auth:hash -- "YourUserPasswordAtLeast12Chars"
```

Copy the hash output as printed into `.env.local`. Keep the `\$` escape characters if the hash helper prints them. The seed script normalizes escaped separators before saving the hash in MySQL. The actual login password is the original password, not the hash.

## 4. Generate Prisma Client and apply the schema

```powershell
npm run db:generate
npm run db:migrate -- --name init
```

Prisma compares `prisma/schema.prisma` with the target database, creates a timestamped SQL migration under `prisma/migrations`, applies it to MySQL, and generates the client. Review and commit the generated migration folder.

## 5. Seed the initial Admin and User accounts

```powershell
npm run db:seed
```

Seeding is explicit in Prisma 7. It upserts the two accounts based on email. If you change either password hash in `.env.local`, rerun `npm run db:seed` for the database account to be updated.

## 6. Check the database and run CloudPanel

```powershell
npm run db:check
npm run dev
```

Open <http://localhost:3000/login>.

Initial login accounts (provided the hashes in `.env.local` were generated using these passwords):

| Role | Email | Initial password |
|---|---|---|
| Admin | `admin@cloudpanel.local` | `PasswordAdmin123!` |
| User | `user@cloudpanel.local` | `PasswordUser123!` |

Change these passwords before exposing the panel outside a local development environment.

## Useful database commands

```powershell
npm run db:check       # Check connectivity and basic table counts
npm run db:studio      # Open Prisma Studio
npm run db:migrate     # Create/apply a development migration
npm run db:deploy      # Apply committed migrations in production
npm run db:seed        # Upsert initial Admin/User accounts
npm run db:generate    # Regenerate Prisma Client
```

## Role and ownership model

- Admin can administer all records; User-owned resources are scoped by `ownerId`.
- Website, hosting database, and FTP account records are linked to their owner.
- Domains belong to a website; website access is checked through its owner.
- Session role and account active state are reloaded from MySQL rather than trusting stale role data in the cookie.
- Every future CRUD server action/API must enforce role and owner checks on the server. Hiding navigation items is not authorization.

The database stores FTP usernames/root paths and hosting database names/users, not plaintext credentials for external services. Secret storage/provisioning needs encryption and a server-side service in a later milestone.

## Production / Linux notes

For deployment, provision MySQL and a dedicated restricted database account on the Linux host. Put `DATABASE_URL`, `SESSION_SECRET`, and seed account hashes in the server's environment (or a protected `.env.local` file), never in Git. Apply migrations with:

```bash
npm install
npm run db:deploy
npm run db:seed
npm run build
npm run start
```

Keep MySQL bound to localhost/private networking and the Next.js Node port behind Nginx. Do not expose MySQL port 3306 to the public internet.
