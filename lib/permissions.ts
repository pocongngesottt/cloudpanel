import type { SessionUser } from "@/lib/session";

/** Admin can manage every tenant resource; users are limited to their own records. */
export function canAccessOwnerResource(user: SessionUser, ownerId: string): boolean {
  return user.role === "ADMIN" || user.id === ownerId;
}

export function isAdmin(user: SessionUser): boolean {
  return user.role === "ADMIN";
}
