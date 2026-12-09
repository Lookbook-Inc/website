import "server-only";
import {
  clearRecovery,
  isProject,
  readRecovery,
  recoveryClient,
  recoveryEnabled,
  storeRecovery,
} from "./recovery-server";

export type FormState = { error?: string; success?: string; next?: string };
const unavailable = "Password recovery is unavailable right now. Try again later.";
const invalidLink = "This link is invalid or has expired. Request a new reset email.";
const invalidSession = "Your recovery session has expired. Request a new reset email.";

function record(project: string, event: string) {
  console.info("[account-recovery]", project, event);
}

export async function sendResetLink(project: string, data: FormData): Promise<FormState> {
  if (!isProject(project) || !recoveryEnabled(project)) return { error: unavailable };
  const email = data.get("email");
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email.trim())) {
    return { error: "Enter a valid email address." };
  }

  const { error } = await recoveryClient(project).auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `https://www.lookbook.inc/account/${project}/recovery`,
  });
  record(project, error ? (error.status === 429 ? "send_rate_limited" : "send_failed") : "send_accepted");
  return { success: "If there’s an account with that email, you’ll receive a reset link. Allow a few minutes before requesting another." };
}

export async function verifyResetLink(project: string, data: FormData): Promise<FormState> {
  if (!isProject(project) || !recoveryEnabled(project)) return { error: unavailable };
  const token = data.get("token");
  if (typeof token !== "string" || !token || token.length > 256) return { error: invalidLink };

  const client = recoveryClient(project);
  const { data: verified, error } = await client.auth.verifyOtp({ type: "recovery", token_hash: token });
  if (error || !verified.session) {
    record(project, "verification_failed");
    return { error: invalidLink };
  }
  if (!await storeRecovery(project, verified.session)) {
    await client.auth.signOut({ scope: "local" });
    record(project, "session_failed");
    return { error: unavailable };
  }
  record(project, "verified");
  return { next: `/account/${project}/update-password` };
}

export async function setNewPassword(project: string, data: FormData): Promise<FormState> {
  if (!isProject(project) || !recoveryEnabled(project)) return { error: unavailable };
  const credentials = await readRecovery(project);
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
      await clearRecovery(project);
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

  await clearRecovery(project);
  const { error: signOutError } = await client.auth.signOut({ scope: "local" });
  if (signOutError) record(project, "session_revocation_failed");
  record(project, "updated");
  return { success: "Password updated. Return to the Lookbook app to sign in with your new password." };
}
