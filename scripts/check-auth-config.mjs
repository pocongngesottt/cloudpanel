
import nextEnv from "@next/env";

// @next/env menggunakan CommonJS.
// Gunakan default import untuk kompatibilitas Node.js ESM.
const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

function validHash(value = "") {
  const [algorithm, salt, digest, extra] = value.split("$");

  return (
    algorithm === "scrypt" &&
    /^[a-f0-9]{32}$/i.test(salt ?? "") &&
    /^[a-f0-9]{128}$/i.test(digest ?? "") &&
    extra === undefined
  );
}

const secret = process.env.SESSION_SECRET ?? "";

const checks = {
  sessionSecretConfigured:
    secret.length >= 32 &&
    !secret.startsWith("replace-with-"),

  sessionSecretLength: secret.length,

  adminEmailConfigured:
    Boolean(process.env.ADMIN_EMAIL),

  adminPasswordHashValid:
    validHash(process.env.ADMIN_PASSWORD_HASH),

  userEmailConfigured:
    Boolean(process.env.USER_EMAIL),

  userPasswordHashValid:
    validHash(process.env.USER_PASSWORD_HASH),
};

console.table(checks);

const success =
  checks.sessionSecretConfigured &&
  checks.adminEmailConfigured &&
  checks.adminPasswordHashValid &&
  checks.userEmailConfigured &&
  checks.userPasswordHashValid;

console.log(
  success
    ? "Authentication configuration: READY"
    : "Authentication configuration: NOT READY"
);

if (!success) {
  process.exitCode = 1;
}
