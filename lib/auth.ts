import "server-only";

import { scrypt, timingSafeEqual } from "node:crypto";
import type { SessionUser, UserRole } from "@/lib/session";

type ConfiguredAccount = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
};

function configuredAccounts(): ConfiguredAccount[] {
  const accounts: ConfiguredAccount[] = [
    {
      id: "env-admin",
      email: process.env.ADMIN_EMAIL ?? "",
      name: process.env.ADMIN_NAME || "CloudPanel Administrator",
      role: "ADMIN",
      passwordHash: process.env.ADMIN_PASSWORD_HASH ?? "",
    },
    {
      id: "env-user",
      email: process.env.USER_EMAIL ?? "",
      name: process.env.USER_NAME || "Hosting User",
      role: "USER",
      passwordHash: process.env.USER_PASSWORD_HASH ?? "",
    },
  ];

  return accounts.filter(
    (account) => account.email.trim() !== "" && account.passwordHash.trim() !== "",
  );
}

function deriveKey(password: string, salt: Buffer, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, length, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

async function verifyPassword(password: string, encodedHash: string): Promise<boolean> {
  const [algorithm, saltHex, digestHex, extra] = encodedHash.split("$");
  if (algorithm !== "scrypt" || !saltHex || !digestHex || extra !== undefined) {
    return false;
  }
  if (!/^[a-f0-9]+$/i.test(saltHex) || !/^[a-f0-9]+$/i.test(digestHex)) {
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
  const account = configuredAccounts().find(
    (candidate) => candidate.email.trim().toLowerCase() === email,
  );

  if (!account || !password) return null;
  const valid = await verifyPassword(password, account.passwordHash);
  if (!valid) return null;

  return {
    id: account.id,
    email: account.email.trim().toLowerCase(),
    name: account.name.trim(),
    role: account.role,
  };
}
