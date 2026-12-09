import "server-only";

import { scrypt, timingSafeEqual } from "node:crypto";
import type { SessionUser, UserRole } from "@/lib/session";
import { getPrismaClient } from "@/lib/prisma";

function deriveKey(password: string, salt: Buffer, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, length, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

async function verifyPassword(password: string, encodedHash: string): Promise<boolean> {
  const [algorithm, saltHex, digestHex, extra] = encodedHash.trim().split("$");
  if (algorithm !== "scrypt" || !saltHex || !digestHex || extra !== undefined) {
    return false;
  }
  if (
    saltHex.length % 2 !== 0 ||
    digestHex.length % 2 !== 0 ||
    !/^[a-f0-9]+$/i.test(saltHex) ||
    !/^[a-f0-9]+$/i.test(digestHex)
  ) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expected = Buffer.from(digestHex, "hex");
  if (salt.length < 16 || expected.length < 32) return false;

  const actual = await deriveKey(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function authenticate(
  emailInput: string,
  password: string,
): Promise<SessionUser | null> {
  const email = emailInput.trim().toLowerCase();
  if (!email || !password) return null;

  const account = await getPrismaClient().user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
      isActive: true,
    },
  });

  if (!account || !account.isActive) return null;

  const valid = await verifyPassword(password, account.passwordHash);
  if (!valid) return null;

  const role: UserRole = account.role === "ADMIN" ? "ADMIN" : "USER";

  return {
    id: account.id,
    email: account.email,
    name: account.name,
    role,
  };
}
