"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser, type SessionUser } from "@/lib/session";
import { getPrismaClient } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

type ResourcePath = "/websites" | "/domains" | "/databases" | "/ftp-accounts";

class InputError extends Error {}
async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

function value(formData: FormData, key: string, maxLength = 255): string {
  return String(formData.get(key) ?? "").trim().slice(0, maxLength);
}

function required(formData: FormData, key: string, label: string, maxLength = 255): string {
  const result = value(formData, key, maxLength);
  if (!result) throw new InputError(`${label} wajib diisi.`);
  return result;
}

function oneOf<T extends string>(input: string, allowed: readonly T[], fallback: T): T {
  return allowed.includes(input as T) ? (input as T) : fallback;
}

function normalizeDomain(input: string): string {
  const domain = input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  if (
    domain.length > 253 ||
    !/^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain)
  ) {
    throw new InputError("Format domain tidak valid. Contoh: example.com.");
  }
  return domain;
}

function normalizePath(input: string, label: string): string {
  const path = input.trim();
  if (!path.startsWith("/") || path.includes("..") || path.includes("\\") || path.length > 255) {
    throw new InputError(`${label} harus berupa path absolut yang valid dan tidak boleh mengandung '..'.`);
  }
  return path;
}

function normalizeIdentifier(input: string, label: string, maxLength: number): string {
  const identifier = input.trim();
  if (!new RegExp(`^[a-zA-Z][a-zA-Z0-9_]{0,${maxLength - 1}}$`).test(identifier)) {
    throw new InputError(`${label} harus diawali huruf dan hanya boleh berisi huruf, angka, atau underscore (maks. ${maxLength} karakter).`);
  }
  return identifier;
}

function isUniqueError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

function redirectWithError(path: ResourcePath, error: unknown): never {
  const message = isUniqueError(error)
    ? "Data sudah digunakan. Periksa domain, nama database, atau username yang harus unik."
    : error instanceof InputError
      ? error.message
      : "Operasi gagal. Periksa koneksi database dan coba kembali.";
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function redirectWithSuccess(path: ResourcePath, message: string): never {
  revalidatePath(path);
  revalidatePath("/");
  revalidatePath("/websites");
  revalidatePath("/domains");
  revalidatePath("/databases");
  revalidatePath("/ftp-accounts");
  redirect(`${path}?success=${encodeURIComponent(message)}`);
}

async function chooseOwnerId(formData: FormData, user: SessionUser): Promise<string> {
  if (user.role !== "ADMIN") return user.id;
  const requestedOwnerId = value(formData, "ownerId", 30) || user.id;
  const owner = await getPrismaClient().user.findFirst({
    where: { id: requestedOwnerId, isActive: true },
    select: { id: true },
  });
  if (!owner) throw new InputError("Pemilik resource tidak ditemukan atau tidak aktif.");
  return owner.id;
}

async function assertWebsiteAccess(websiteId: string, user: SessionUser, ownerId?: string) {
  const website = await getPrismaClient().website.findFirst({
    where: {
      id: websiteId,
      ...(user.role === "ADMIN" ? {} : { ownerId: user.id }),
      ...(ownerId ? { ownerId } : {}),
    },
    select: { id: true, ownerId: true },
  });
  if (!website) throw new InputError("Website tidak ditemukan atau Anda tidak memiliki akses.");
  return website;
}

async function writeActivity(
  tx: Prisma.TransactionClient,
  user: SessionUser,
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, string | boolean | null>,
) {
  await tx.activityLog.create({
    data: { actorId: user.id, action, entityType, entityId, details },
  });
}

// -----------------------------------------------------------------------------
// Websites
// -----------------------------------------------------------------------------

export async function createWebsiteAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  let createdId = "";
  try {
    const ownerId = await chooseOwnerId(formData, user);
    const name = required(formData, "name", "Nama website", 120);
    const domain = normalizeDomain(required(formData, "domain", "Domain", 253));
    const documentRoot = normalizePath(
      value(formData, "documentRoot", 255) || `/home/${domain}/public_html`,
      "Document root",
    );

    const prisma = getPrismaClient();
    await prisma.$transaction(async (tx) => {
      const website = await tx.website.create({
        data: { ownerId, name, documentRoot, status: "PENDING", sslStatus: "NOT_INSTALLED" },
      });
      createdId = website.id;
      await tx.domain.create({
        data: { websiteId: website.id, domain, isPrimary: true, status: "PENDING" },
      });
      await writeActivity(tx, user, "CREATE", "WEBSITE", website.id, { name, domain });
    });
  } catch (error) {
    redirectWithError("/websites", error);
  }
  if (!createdId) redirect("/websites?error=Website+gagal+dibuat.");
  redirectWithSuccess("/websites", "Website berhasil ditambahkan.");
}

export async function updateWebsiteAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = required(formData, "id", "ID website", 30);
  try {
    const prisma = getPrismaClient();
    const existing = await prisma.website.findFirst({
      where: { id, ...(user.role === "ADMIN" ? {} : { ownerId: user.id }) },
      select: { id: true, name: true },
    });
    if (!existing) throw new InputError("Website tidak ditemukan atau Anda tidak memiliki akses.");

    const name = required(formData, "name", "Nama website", 120);
    const documentRoot = normalizePath(required(formData, "documentRoot", "Document root", 255), "Document root");
    const status = oneOf(value(formData, "status"), ["ACTIVE", "PENDING", "SUSPENDED"] as const, "PENDING");
    const sslStatus = oneOf(value(formData, "sslStatus"), ["ACTIVE", "EXPIRING", "NOT_INSTALLED"] as const, "NOT_INSTALLED");

    await prisma.$transaction(async (tx) => {
      await tx.website.update({ where: { id }, data: { name, documentRoot, status, sslStatus } });
      await writeActivity(tx, user, "UPDATE", "WEBSITE", id, { name, status, sslStatus });
    });
  } catch (error) {
    redirectWithError("/websites", error);
  }
  redirectWithSuccess("/websites", "Website berhasil diperbarui.");
}

export async function deleteWebsiteAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = required(formData, "id", "ID website", 30);
  try {
    const prisma = getPrismaClient();
    const existing = await prisma.website.findFirst({
      where: { id, ...(user.role === "ADMIN" ? {} : { ownerId: user.id }) },
      select: { id: true, name: true },
    });
    if (!existing) throw new InputError("Website tidak ditemukan atau Anda tidak memiliki akses.");
    await prisma.$transaction(async (tx) => {
      await tx.website.delete({ where: { id } });
      await writeActivity(tx, user, "DELETE", "WEBSITE", id, { name: existing.name });
    });
  } catch (error) {
    redirectWithError("/websites", error);
  }
  redirectWithSuccess("/websites", "Website berhasil dihapus.");
}

// -----------------------------------------------------------------------------
// Domains
// -----------------------------------------------------------------------------

export async function createDomainAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  try {
    const websiteId = required(formData, "websiteId", "Website", 30);
    await assertWebsiteAccess(websiteId, user);
    const domain = normalizeDomain(required(formData, "domain", "Domain", 253));
    const status = oneOf(value(formData, "status"), ["ACTIVE", "PENDING", "EXPIRED"] as const, "PENDING");
    const isPrimary = value(formData, "isPrimary") === "on";
    const prisma = getPrismaClient();

    await prisma.$transaction(async (tx) => {
      if (isPrimary) await tx.domain.updateMany({ where: { websiteId }, data: { isPrimary: false } });
      const created = await tx.domain.create({ data: { websiteId, domain, status, isPrimary } });
      await writeActivity(tx, user, "CREATE", "DOMAIN", created.id, { domain, websiteId, isPrimary });
    });
  } catch (error) {
    redirectWithError("/domains", error);
  }
  redirectWithSuccess("/domains", "Domain berhasil ditambahkan.");
}

export async function updateDomainAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = required(formData, "id", "ID domain", 30);
  try {
    const prisma = getPrismaClient();
    const existing = await prisma.domain.findFirst({
      where: { id, ...(user.role === "ADMIN" ? {} : { website: { is: { ownerId: user.id } } }) },
      select: { id: true, websiteId: true },
    });
    if (!existing) throw new InputError("Domain tidak ditemukan atau Anda tidak memiliki akses.");

    const domain = normalizeDomain(required(formData, "domain", "Domain", 253));
    const status = oneOf(value(formData, "status"), ["ACTIVE", "PENDING", "EXPIRED"] as const, "PENDING");
    const isPrimary = value(formData, "isPrimary") === "on";

    await prisma.$transaction(async (tx) => {
      if (isPrimary) {
        await tx.domain.updateMany({ where: { websiteId: existing.websiteId }, data: { isPrimary: false } });
      }
      await tx.domain.update({ where: { id }, data: { domain, status, isPrimary } });
      await writeActivity(tx, user, "UPDATE", "DOMAIN", id, { domain, status, isPrimary });
    });
  } catch (error) {
    redirectWithError("/domains", error);
  }
  redirectWithSuccess("/domains", "Domain berhasil diperbarui.");
}

export async function deleteDomainAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = required(formData, "id", "ID domain", 30);
  try {
    const prisma = getPrismaClient();
    const existing = await prisma.domain.findFirst({
      where: { id, ...(user.role === "ADMIN" ? {} : { website: { is: { ownerId: user.id } } }) },
      select: { id: true, domain: true },
    });
    if (!existing) throw new InputError("Domain tidak ditemukan atau Anda tidak memiliki akses.");
    await prisma.$transaction(async (tx) => {
      await tx.domain.delete({ where: { id } });
      await writeActivity(tx, user, "DELETE", "DOMAIN", id, { domain: existing.domain });
    });
  } catch (error) {
    redirectWithError("/domains", error);
  }
  redirectWithSuccess("/domains", "Domain berhasil dihapus.");
}

// -----------------------------------------------------------------------------
// Hosting database metadata (does not provision a real MySQL database/user).
// -----------------------------------------------------------------------------

export async function createHostingDatabaseAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  try {
    const ownerId = await chooseOwnerId(formData, user);
    const name = required(formData, "name", "Nama database", 120);
    const databaseName = normalizeIdentifier(required(formData, "databaseName", "Database name", 64), "Database name", 64);
    const databaseUser = normalizeIdentifier(required(formData, "databaseUser", "Database user", 32), "Database user", 32);
    const databaseHost = value(formData, "databaseHost", 191) || "localhost";
    const websiteId = value(formData, "websiteId", 30) || null;
    if (websiteId) await assertWebsiteAccess(websiteId, user, ownerId);

    const prisma = getPrismaClient();
    await prisma.$transaction(async (tx) => {
      const created = await tx.hostingDatabase.create({
        data: { ownerId, websiteId, name, databaseName, databaseUser, databaseHost, status: "ACTIVE" },
      });
      await writeActivity(tx, user, "CREATE", "HOSTING_DATABASE", created.id, { databaseName, databaseUser });
    });
  } catch (error) {
    redirectWithError("/databases", error);
  }
  redirectWithSuccess("/databases", "Data database hosting berhasil ditambahkan.");
}

export async function updateHostingDatabaseAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = required(formData, "id", "ID database", 30);
  try {
    const prisma = getPrismaClient();
    const existing = await prisma.hostingDatabase.findFirst({
      where: { id, ...(user.role === "ADMIN" ? {} : { ownerId: user.id }) },
      select: { id: true },
    });
    if (!existing) throw new InputError("Database hosting tidak ditemukan atau Anda tidak memiliki akses.");
    const name = required(formData, "name", "Nama database", 120);
    const databaseName = normalizeIdentifier(required(formData, "databaseName", "Database name", 64), "Database name", 64);
    const databaseUser = normalizeIdentifier(required(formData, "databaseUser", "Database user", 32), "Database user", 32);
    const databaseHost = value(formData, "databaseHost", 191) || "localhost";
    const status = oneOf(value(formData, "status"), ["ACTIVE", "SUSPENDED"] as const, "ACTIVE");

    await prisma.$transaction(async (tx) => {
      await tx.hostingDatabase.update({ where: { id }, data: { name, databaseName, databaseUser, databaseHost, status } });
      await writeActivity(tx, user, "UPDATE", "HOSTING_DATABASE", id, { databaseName, databaseUser, status });
    });
  } catch (error) {
    redirectWithError("/databases", error);
  }
  redirectWithSuccess("/databases", "Data database hosting berhasil diperbarui.");
}

export async function deleteHostingDatabaseAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = required(formData, "id", "ID database", 30);
  try {
    const prisma = getPrismaClient();
    const existing = await prisma.hostingDatabase.findFirst({
      where: { id, ...(user.role === "ADMIN" ? {} : { ownerId: user.id }) },
      select: { id: true, databaseName: true },
    });
    if (!existing) throw new InputError("Database hosting tidak ditemukan atau Anda tidak memiliki akses.");
    await prisma.$transaction(async (tx) => {
      await tx.hostingDatabase.delete({ where: { id } });
      await writeActivity(tx, user, "DELETE", "HOSTING_DATABASE", id, { databaseName: existing.databaseName });
    });
  } catch (error) {
    redirectWithError("/databases", error);
  }
  redirectWithSuccess("/databases", "Data database hosting berhasil dihapus.");
}

// -----------------------------------------------------------------------------
// FTP metadata (does not create a Linux/FTP system account yet).
// -----------------------------------------------------------------------------

export async function createFtpAccountAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  try {
    const ownerId = await chooseOwnerId(formData, user);
    const username = required(formData, "username", "FTP username", 191);
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{1,63}$/.test(username)) {
      throw new InputError("FTP username hanya boleh berisi huruf, angka, titik, underscore, atau tanda hubung (2–64 karakter).");
    }
    const rootPath = normalizePath(required(formData, "rootPath", "Root path", 255), "Root path");
    const websiteId = value(formData, "websiteId", 30) || null;
    if (websiteId) await assertWebsiteAccess(websiteId, user, ownerId);

    const prisma = getPrismaClient();
    await prisma.$transaction(async (tx) => {
      const created = await tx.ftpAccount.create({ data: { ownerId, websiteId, username, rootPath, status: "ACTIVE" } });
      await writeActivity(tx, user, "CREATE", "FTP_ACCOUNT", created.id, { username, rootPath });
    });
  } catch (error) {
    redirectWithError("/ftp-accounts", error);
  }
  redirectWithSuccess("/ftp-accounts", "Metadata akun FTP berhasil ditambahkan.");
}

export async function updateFtpAccountAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = required(formData, "id", "ID FTP account", 30);
  try {
    const prisma = getPrismaClient();
    const existing = await prisma.ftpAccount.findFirst({
      where: { id, ...(user.role === "ADMIN" ? {} : { ownerId: user.id }) },
      select: { id: true },
    });
    if (!existing) throw new InputError("Akun FTP tidak ditemukan atau Anda tidak memiliki akses.");
    const username = required(formData, "username", "FTP username", 191);
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{1,63}$/.test(username)) {
      throw new InputError("FTP username hanya boleh berisi huruf, angka, titik, underscore, atau tanda hubung (2–64 karakter).");
    }
    const rootPath = normalizePath(required(formData, "rootPath", "Root path", 255), "Root path");
    const status = oneOf(value(formData, "status"), ["ACTIVE", "DISABLED"] as const, "ACTIVE");

    await prisma.$transaction(async (tx) => {
      await tx.ftpAccount.update({ where: { id }, data: { username, rootPath, status } });
      await writeActivity(tx, user, "UPDATE", "FTP_ACCOUNT", id, { username, rootPath, status });
    });
  } catch (error) {
    redirectWithError("/ftp-accounts", error);
  }
  redirectWithSuccess("/ftp-accounts", "Metadata akun FTP berhasil diperbarui.");
}

export async function deleteFtpAccountAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = required(formData, "id", "ID FTP account", 30);
  try {
    const prisma = getPrismaClient();
    const existing = await prisma.ftpAccount.findFirst({
      where: { id, ...(user.role === "ADMIN" ? {} : { ownerId: user.id }) },
      select: { id: true, username: true },
    });
    if (!existing) throw new InputError("Akun FTP tidak ditemukan atau Anda tidak memiliki akses.");
    await prisma.$transaction(async (tx) => {
      await tx.ftpAccount.delete({ where: { id } });
      await writeActivity(tx, user, "DELETE", "FTP_ACCOUNT", id, { username: existing.username });
    });
  } catch (error) {
    redirectWithError("/ftp-accounts", error);
  }
  redirectWithSuccess("/ftp-accounts", "Metadata akun FTP berhasil dihapus.");
}
