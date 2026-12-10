import { handleRecoveryAction } from "../../../recovery-handler";
import { lookbookRecoveryRoute } from "../../../recovery-routes";

export async function POST(request: Request, { params }: { params: Promise<{ step: string }> }) {
  return handleRecoveryAction(request, lookbookRecoveryRoute, (await params).step);
}
