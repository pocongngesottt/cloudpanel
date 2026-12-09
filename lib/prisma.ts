import "server-only";

import { PrismaClient } from "@/generated/prisma/client";
import { createMariaDbAdapter } from "@/lib/db-adapter";

const globalForPrisma = globalThis as unknown as {
  cloudPanelPrisma?: PrismaClient;
};

/** Lazily create one Prisma Client per Node.js process. */
export function getPrismaClient(): PrismaClient {
  if (!globalForPrisma.cloudPanelPrisma) {
    globalForPrisma.cloudPanelPrisma = new PrismaClient({
      adapter: createMariaDbAdapter(),
    });
  }

  return globalForPrisma.cloudPanelPrisma;
}
