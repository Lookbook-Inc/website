import { lookbookRecoveryRoute } from "../../recovery-routes";
import { PublicRecoveryPage } from "../../recovery-steps";

export default async function LookbookRecovery({ params }: { params: Promise<{ step?: string[] }> }) {
  return <PublicRecoveryPage route={lookbookRecoveryRoute} steps={(await params).step} />;
}
