import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Project, RecoveryRoute } from "./recovery-routes";

const projects = {
  testing: {
    url: "https://xkrjtkjbncbkfhxvybwt.supabase.co",
    key: () => process.env.LOOKBOOK_TESTING_AUTH_PUBLIC_KEY,
  },
  mvp: {
    url: "https://rakvprlrkllnbfzaacmn.supabase.co",
    key: () => process.env.LOOKBOOK_MVP_AUTH_PUBLIC_KEY,
  },
};

function publicKey(project: Project) {
  const config = projects[project];
  const key = config.key();
  if (!key) return null;
  if (key.startsWith("sb_publishable_")) return key;

  try {
    const segments = key.split(".");
    if (segments.length !== 3) return null;
    const claims = JSON.parse(Buffer.from(segments[1], "base64url").toString("utf8"));
    const ref = new URL(config.url).hostname.split(".")[0];
    return claims.role === "anon" && claims.ref === ref ? key : null;
  } catch {
    return null;
  }
}

export function recoveryClient(project: Project) {
  const key = publicKey(project);
  if (!key) throw new Error("Missing a public Auth key for this project");

  return createClient(projects[project].url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, options) => fetch(input, { ...options, cache: "no-store" }) },
  });
}

export function recoveryEnabled(project: Project) {
  return Boolean(recoveryKey() && publicKey(project));
}

const lifetimeSeconds = 10 * 60;

type RecoveryCredentials = {
  access_token: string;
  refresh_token: string;
};

function recoveryKey() {
  const value = Buffer.from(process.env.LOOKBOOK_RECOVERY_COOKIE_KEY ?? "", "base64");
  return value.length === 32 ? value : null;
}

function cookieOptions(route: RecoveryRoute) {
  return {
    path: route.basePath,
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

export async function storeRecovery(
  route: RecoveryRoute,
  credentials: RecoveryCredentials & { expires_at?: number },
) {
  const key = recoveryKey();
  const now = Math.floor(Date.now() / 1000);
  const maxAge = Math.min(lifetimeSeconds, (credentials.expires_at ?? now + lifetimeSeconds) - now);
  if (!key || maxAge <= 0) return false;

  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(Buffer.from(route.project));
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify({
      access_token: credentials.access_token,
      refresh_token: credentials.refresh_token,
      expiresAt: (now + maxAge) * 1000,
    })),
    cipher.final(),
  ]);
  const value = Buffer.concat([nonce, cipher.getAuthTag(), ciphertext]).toString("base64url");
  if (value.length > 3800) return false;

  const jar = await cookies();
  jar.set(route.cookieName, value, { ...cookieOptions(route), maxAge });
  return true;
}

export async function readRecovery(route: RecoveryRoute): Promise<RecoveryCredentials | null> {
  const key = recoveryKey();
  const jar = await cookies();
  const value = jar.get(route.cookieName)?.value;
  if (!key || !value || value.length > 3800) return null;

  try {
    const bytes = Buffer.from(value, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
    decipher.setAAD(Buffer.from(route.project));
    decipher.setAuthTag(bytes.subarray(12, 28));
    const plaintext = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]);
    const data = JSON.parse(plaintext.toString("utf8"));
    if (
      typeof data.expiresAt !== "number" || data.expiresAt <= Date.now() ||
      typeof data.access_token !== "string" || typeof data.refresh_token !== "string"
    ) return null;
    return { access_token: data.access_token, refresh_token: data.refresh_token };
  } catch {
    return null;
  }
}

export async function clearRecovery(route: RecoveryRoute) {
  const jar = await cookies();
  jar.set(route.cookieName, "", { ...cookieOptions(route), maxAge: 0 });
}
