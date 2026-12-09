import dotenv from "dotenv";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

// Load the same local env file used by Next.js; shell-provided values still win.
dotenv.config({ path: ".env.local" });
dotenv.config();

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required before running the seed.`);
  return value;
}

function seedHash(name: string): string {
  // Next.js env files escape literal dollar signs as \\$. Normalize that form for the DB.
  const value = required(name).replace(/\\\$/g, "$");
  const [algorithm, salt, digest, extra] = value.split("$");
  if (
    algorithm !== "scrypt" ||
    !/^[a-f0-9]{32}$/i.test(salt ?? "") ||
    !/^[a-f0-9]{128}$/i.test(digest ?? "") ||
    extra !== undefined
  ) {
    throw new Error(`${name} is not a valid scrypt password hash. Run npm run auth:hash first.`);
  }
  return value;
}

function createAdapter() {
  const connectionString = required("DATABASE_URL");
  const url = new URL(connectionString);
  if (url.protocol !== "mysql:") throw new Error("DATABASE_URL must use mysql://.");

  const database = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  const user = decodeURIComponent(url.username);
  if (!url.hostname || !database || !user) {
    throw new Error("DATABASE_URL must include host, database, and username.");
  }

  return new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user,
    password: decodeURIComponent(url.password),
    database,
    connectionLimit: 5,
  });
}

async function main() {
  const prisma = new PrismaClient({ adapter: createAdapter() });

  try {
    const accounts = [
      {
        email: required("ADMIN_EMAIL").toLowerCase(),
        name: process.env.ADMIN_NAME?.trim() || "CloudPanel Administrator",
        passwordHash: seedHash("ADMIN_PASSWORD_HASH"),
        role: "ADMIN" as const,
      },
      {
        email: required("USER_EMAIL").toLowerCase(),
        name: process.env.USER_NAME?.trim() || "Hosting User",
        passwordHash: seedHash("USER_PASSWORD_HASH"),
        role: "USER" as const,
      },
    ];

    if (accounts[0].email === accounts[1].email) {
      throw new Error("ADMIN_EMAIL and USER_EMAIL must be different.");
    }

    for (const account of accounts) {
      await prisma.user.upsert({
        where: { email: account.email },
        update: {
          name: account.name,
          passwordHash: account.passwordHash,
          role: account.role,
          isActive: true,
        },
        create: {
          ...account,
          isActive: true,
        },
      });
      console.log(`Seeded account: ${account.email} (${account.role})`);
    }

    console.log("CloudPanel database seed completed.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Database seed failed:", error);
  process.exitCode = 1;
});
