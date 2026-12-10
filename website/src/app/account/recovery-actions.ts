import "server-only";
import {
  clearRecovery,
  readRecovery,
  recoveryClient,
  recoveryEnabled,
  storeRecovery,
} from "./recovery-server";
import type { RecoveryRoute } from "./recovery-routes";

export type FormState = { error?: string; success?: string; next?: string };
const unavailable = "Password recovery is unavailable right now. Try again later.";
const invalidLink = "This link is invalid or has expired. Request a new reset email.";
const invalidSession = "Your recovery session has expired. Request a new reset email.";

function record(project: string, event: string) {
  console.info("[account-recovery]", project, event);
}

export async function sendResetLink(route: RecoveryRoute, data: FormData): Promise<FormState> {
  const { project } = route;
  if (!recoveryEnabled(project)) return { error: unavailable };
  const email = data.get("email");
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email.trim())) {
    return { error: "Enter a valid email address." };
  }

  const { error } = await recoveryClient(project).auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `https://www.lookbook.inc${route.linkPath}`,
  });
  record(project, error ? (error.status === 429 ? "send_rate_limited" : "send_failed") : "send_accepted");
  return { success: "If there’s an account with that email, you’ll receive a reset link. Allow a few minutes before requesting another." };
}

export async function verifyResetLink(route: RecoveryRoute, data: FormData): Promise<FormState> {
  const { project } = route;
  if (!recoveryEnabled(project)) return { error: unavailable };
  const token = data.get("token");
  if (typeof token !== "string" || !token || token.length > 256) return { error: invalidLink };

  const client = recoveryClient(project);
  const { data: verified, error } = await client.auth.verifyOtp({ type: "recovery", token_hash: token });
  if (error || !verified.session) {
    record(project, "verification_failed");
    return { error: invalidLink };
  }
  if (!await storeRecovery(route, verified.session)) {
    await client.auth.signOut({ scope: "local" });
    record(project, "session_failed");
    return { error: unavailable };
  }
  record(project, "verified");
  return { next: `${route.basePath}/update-password` };
}

export async function setNewPassword(route: RecoveryRoute, data: FormData): Promise<FormState> {
  const { project } = route;
  if (!recoveryEnabled(project)) return { error: unavailable };
  const credentials = await readRecovery(route);
  if (!credentials) return { error: invalidSession };

  const password = data.get("password");
  if (typeof password !== "string" || password.length < 8) {
    return { error: "Use at least eight characters." };
  }
  if (password !== data.get("confirmation")) return { error: "The passwords must match." };

  const client = recoveryClient(project);
  const { error: sessionError } = await client.auth.setSession(credentials);
  if (sessionError) {
    if (sessionError.status && sessionError.status < 500) {
      await clearRecovery(route);
      return { error: invalidSession };
    }
    return { error: unavailable };
  }

  const { error } = await client.auth.updateUser({ password });
  if (error) {
    record(project, "update_failed");
    if (error.code === "weak_password") return { error: "Choose a stronger password and try again." };
    if (error.code === "same_password") return { error: "Choose a different password from your current one." };
    return { error: "We couldn’t update your password. Try again or request a new reset email." };
  }

  await clearRecovery(route);
  const { error: signOutError } = await client.auth.signOut({ scope: "local" });
  if (signOutError) record(project, "session_revocation_failed");
  record(project, "updated");
  return { success: `Password updated. Return to ${route.appName} to sign in with your new password.` };
}
