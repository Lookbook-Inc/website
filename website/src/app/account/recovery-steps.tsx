import Link from "next/link";
import { notFound } from "next/navigation";
import { RecoveryForm } from "./recovery-form";
import { RecoveryPage } from "./recovery-page";
import type { RecoveryRoute } from "./recovery-routes";
import { readRecovery, recoveryEnabled } from "./recovery-server";

const unavailable = <p>Password recovery is unavailable right now. Try again later.</p>;

export function RecoveryRequestPage({ route }: { route: RecoveryRoute }) {
  return (
    <RecoveryPage title="Reset your password">
      {recoveryEnabled(route.project) ? (
        <>
          <p>Enter the email address you use to sign in to {route.appName}.</p>
          <RecoveryForm basePath={route.basePath} step="request" />
        </>
      ) : unavailable}
    </RecoveryPage>
  );
}

export function RecoveryLinkPage({ route }: { route: RecoveryRoute }) {
  return (
    <RecoveryPage title="Reset your password">
      {recoveryEnabled(route.project) ? (
        <>
          <p>Continue to choose a new password for your {route.appName} account.</p>
          <RecoveryForm basePath={route.basePath} step="verify" />
          <Link href={`${route.basePath}/forgot-password`}>Request another email</Link>
        </>
      ) : unavailable}
    </RecoveryPage>
  );
}

export async function RecoveryPasswordPage({ route }: { route: RecoveryRoute }) {
  const hasRecovery = Boolean(await readRecovery(route));
  return (
    <RecoveryPage title="Choose a new password">
      <RecoveryForm basePath={route.basePath} step="update" hasRecovery={hasRecovery} />
      <Link href={`${route.basePath}/forgot-password`}>Request another email</Link>
    </RecoveryPage>
  );
}

export function PublicRecoveryPage({ route, steps = [] }: { route: RecoveryRoute; steps?: string[] }) {
  if (steps.length === 0) return <RecoveryLinkPage route={route} />;
  if (steps.length !== 1) notFound();

  switch (steps[0]) {
    case "forgot-password": return <RecoveryRequestPage route={route} />;
    case "update-password": return <RecoveryPasswordPage route={route} />;
    default: return notFound();
  }
}
