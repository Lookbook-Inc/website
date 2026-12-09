import { NextResponse } from "next/server";
import { sendResetLink, setNewPassword, verifyResetLink, type FormState } from "../../../recovery-actions";
import { isProject } from "../../../recovery-server";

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

export async function POST(
  request: Request,
  { params }: { params: Promise<{ project: string; step: string }> },
) {
  if (!sameOrigin(request)) return respond({ error: "Open the Lookbook recovery page to continue." }, 403);
  const { project, step } = await params;
  if (!isProject(project)) return respond({ error: "Recovery page not found." }, 404);
  if (Number(request.headers.get("content-length")) > 12_000) {
    return respond({ error: "The request is too large." }, 413);
  }

  try {
    const fields = await request.formData();
    switch (step) {
      case "request": return respond(await sendResetLink(project, fields));
      case "verify": return respond(await verifyResetLink(project, fields));
      case "update": return respond(await setNewPassword(project, fields));
      default: return respond({ error: "Recovery page not found." }, 404);
    }
  } catch {
    console.info("[account-recovery]", project, "request_failed");
    return respond({ error: "We couldn’t complete the request. Please try again." }, 503);
  }
}
