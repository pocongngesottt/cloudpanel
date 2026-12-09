import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error("Usage: npm run auth:hash -- 'a-password-at-least-12-characters'");
  process.exit(1);
}

const salt = randomBytes(16);
const derivedKey = scryptSync(password, salt, 64);
// Next.js expands $VAR references inside .env files. Escape separators so
// this output can be pasted directly into .env.local without corrupting it.
const encodedHash = `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
console.log(encodedHash.replaceAll("$", "\\$"));
