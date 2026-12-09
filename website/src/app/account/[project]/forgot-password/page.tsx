import { notFound } from "next/navigation";
import { legacyRecoveryRoute } from "../../recovery-routes";
import { RecoveryRequestPage } from "../../recovery-steps";

export default async function ForgotPassword({ params }: { params: Promise<{ project: string }> }) {
  const route = legacyRecoveryRoute((await params).project);
  if (!route) notFound();
  return <RecoveryRequestPage route={route} />;
}
