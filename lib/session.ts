import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";

const deriveKey = promisify(scrypt);
const cookieName = "task-helper-session";
const sessionSeconds = 60 * 60 * 24 * 7;

function config() {
  const email = process.env.TASK_HELPER_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.TASK_HELPER_PASSWORD_HASH;
  const secret = process.env.TASK_HELPER_SESSION_SECRET;
  return email && passwordHash && secret && secret.length >= 32
    ? { email, passwordHash, secret }
    : null;
}

function signature(settings: NonNullable<ReturnType<typeof config>>, expiry: string) {
  return createHmac("sha256", settings.secret)
    .update(JSON.stringify([settings.email, settings.passwordHash, expiry]))
    .digest("base64url");
}

export async function getSessionEmail() {
  const token = (await cookies()).get(cookieName)?.value;
  const settings = config();
  if (!settings || !token) return null;

  const [expiry, proof, extra] = token.split(".");
  if (extra !== undefined || !/^\d+$/.test(expiry) || Number(expiry) <= Date.now() || !proof) {
    return null;
  }

  const expected = Buffer.from(signature(settings, expiry));
  const actual = Buffer.from(proof);
  return expected.length === actual.length && timingSafeEqual(expected, actual)
    ? settings.email
    : null;
}

export async function signIn(email: unknown, password: unknown) {
  const settings = config();
  if (!settings) return "unconfigured";
  if (typeof email !== "string" || typeof password !== "string" || password.length > 1024) {
    return "invalid";
  }

  const [salt, hash] = settings.passwordHash.split(":");
  if (!salt || !hash || !/^[a-f0-9]{128}$/.test(hash)) return "unconfigured";
  const actual = await deriveKey(password, salt, 64) as Buffer;
  if (!timingSafeEqual(Buffer.from(hash, "hex"), actual) || email.trim().toLowerCase() !== settings.email) {
    return "invalid";
  }

  const expiry = String(Date.now() + sessionSeconds * 1000);
  (await cookies()).set(cookieName, `${expiry}.${signature(settings, expiry)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionSeconds,
  });
  return "ok";
}

export async function signOut() {
  (await cookies()).delete(cookieName);
}
