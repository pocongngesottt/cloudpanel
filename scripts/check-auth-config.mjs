import nextEnv from "@next/env";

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
  sessionSecretConfigured: secret.length >= 32 && !secret.startsWith("replace-with-"),
  sessionSecretLength: secret.length,
  adminEmailConfigured: Boolean(process.env.ADMIN_EMAIL),
  adminPasswordHashValid: validHash(process.env.ADMIN_PASSWORD_HASH),
  userEmailConfigured: Boolean(process.env.USER_EMAIL),
  userPasswordHashValid: validHash(process.env.USER_PASSWORD_HASH),
};

console.table(checks);
const ready =
  checks.sessionSecretConfigured &&
  checks.adminEmailConfigured &&
  checks.adminPasswordHashValid &&
  checks.userEmailConfigured &&
  checks.userPasswordHashValid;
console.log(ready ? "Authentication configuration: READY" : "Authentication configuration: NOT READY");
if (!ready) process.exitCode = 1;
