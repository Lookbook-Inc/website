import { NextResponse } from "next/server";
import { sendResetLink, setNewPassword, verifyResetLink, type FormState } from "./recovery-actions";
import type { RecoveryRoute } from "./recovery-routes";

function respond(state: FormState, status = 200) {
  return NextResponse.json(state, { status, headers: { "Cache-Control": "private, no-store" } });
}

function sameOrigin(request: Request) {
  const host = request.headers.get("host");
  if (!host) return false;
  const origin = request.headers.get("origin");
  const httpsOrigin = `https://${host}`;
  return origin === httpsOrigin ||
    (process.env.NODE_ENV !== "production" && origin === `http://${host}`);
}

export async function handleRecoveryAction(request: Request, route: RecoveryRoute | undefined, step: string) {
  if (!sameOrigin(request)) return respond({ error: "Open the Lookbook recovery page to continue." }, 403);
  if (!route) return respond({ error: "Recovery page not found." }, 404);
  if (Number(request.headers.get("content-length")) > 12_000) {
    return respond({ error: "The request is too large." }, 413);
  }

  try {
    const fields = await request.formData();
    switch (step) {
      case "request": return respond(await sendResetLink(route, fields));
      case "verify": return respond(await verifyResetLink(route, fields));
      case "update": return respond(await setNewPassword(route, fields));
      default: return respond({ error: "Recovery page not found." }, 404);
    }
  } catch {
    console.info("[account-recovery]", route.project, "request_failed");
    return respond({ error: "We couldn’t complete the request. Please try again." }, 503);
  }
}
