import dotenv from "dotenv";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

dotenv.config({ path: ".env.local" });
dotenv.config();

function createAdapter() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured.");
  const url = new URL(connectionString);
  if (url.protocol !== "mysql:") throw new Error("DATABASE_URL must use mysql://.");
  const database = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  if (!url.hostname || !database || !url.username) {
    throw new Error("DATABASE_URL must include host, database, and username.");
  }
  return new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
    connectionLimit: 2,
  });
}

async function main() {
  const prisma = new PrismaClient({ adapter: createAdapter() });
  try {
    await prisma.$queryRaw`SELECT 1`;
    const [users, servers, websites, domains, hostingDatabases, ftpAccounts, activityLogs] = await Promise.all([
      prisma.user.count(),
      prisma.server.count(),
      prisma.website.count(),
      prisma.domain.count(),
      prisma.hostingDatabase.count(),
      prisma.ftpAccount.count(),
      prisma.activityLog.count(),
    ]);
    console.table({ users, servers, websites, domains, hostingDatabases, ftpAccounts, activityLogs });
    console.log("MySQL connection: OK");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("MySQL connection check failed:", error);
  process.exitCode = 1;
});
