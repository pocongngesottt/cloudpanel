import { PrismaMariaDb } from "@prisma/adapter-mariadb";

/** Build the Prisma 7 MySQL/MariaDB driver adapter from DATABASE_URL. */
export function createMariaDbAdapter() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new Error("DATABASE_URL is not a valid MySQL connection URL.");
  }

  if (url.protocol !== "mysql:") {
    throw new Error("DATABASE_URL must use the mysql:// protocol.");
  }

  const database = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  const user = decodeURIComponent(url.username);
  const password = decodeURIComponent(url.password);

  if (!url.hostname || !database || !user) {
    throw new Error("DATABASE_URL must include host, database, and username.");
  }

  return new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user,
    password,
    database,
    connectionLimit: 5,
  });
}
