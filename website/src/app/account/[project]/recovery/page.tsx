import { notFound } from "next/navigation";
import { legacyRecoveryRoute } from "../../recovery-routes";
import { RecoveryLinkPage } from "../../recovery-steps";

export default async function RecoveryLink({ params }: { params: Promise<{ project: string }> }) {
  const route = legacyRecoveryRoute((await params).project);
  if (!route) notFound();
  return <RecoveryLinkPage route={route} />;
}
