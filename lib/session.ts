import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getPrismaClient } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "cloudpanel_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

export type UserRole = "ADMIN" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

type SessionPayload = SessionUser & {
  iat: number;
  exp: number;
};

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith("replace-with-")) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  return secret;
}

function sign(encodedPayload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    ...user,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encodedPayload}.${sign(encodedPayload)}`;
}

function isUserRole(value: unknown): value is UserRole {
  return value === "ADMIN" || value === "USER";
}

/** Verify the signed cookie, then reload role and active status from MySQL. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  let userId: string;

  try {
    const [encodedPayload, suppliedSignature, extra] = token.split(".");
    if (!encodedPayload || !suppliedSignature || extra !== undefined) return null;

    const expectedSignature = sign(encodedPayload);
    const expectedBuffer = Buffer.from(expectedSignature);
    const suppliedBuffer = Buffer.from(suppliedSignature);
    if (
      expectedBuffer.length !== suppliedBuffer.length ||
      !timingSafeEqual(expectedBuffer, suppliedBuffer)
    ) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;

    const now = Math.floor(Date.now() / 1000);
    if (
      typeof payload.id !== "string" ||
      !isUserRole(payload.role) ||
      typeof payload.exp !== "number" ||
      payload.exp <= now
    ) {
      return null;
    }

    userId = payload.id;
  } catch {
    return null;
  }

  // Database errors are intentionally not swallowed: an outage is not the same as logout.
  const account = await getPrismaClient().user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, isActive: true },
  });

  if (!account || !account.isActive) return null;

  return {
    id: account.id,
    email: account.email,
    name: account.name,
    role: account.role === "ADMIN" ? "ADMIN" : "USER",
  };
}
