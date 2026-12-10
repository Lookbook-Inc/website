import { notFound } from "next/navigation";
import { legacyRecoveryRoute } from "../../recovery-routes";
import { RecoveryPasswordPage } from "../../recovery-steps";

export default async function UpdatePassword({ params }: { params: Promise<{ project: string }> }) {
  const route = legacyRecoveryRoute((await params).project);
  if (!route) notFound();
  return <RecoveryPasswordPage route={route} />;
}
