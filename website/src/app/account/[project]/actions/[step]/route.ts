import { handleRecoveryAction } from "../../../recovery-handler";
import { legacyRecoveryRoute } from "../../../recovery-routes";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ project: string; step: string }> },
) {
  const { project, step } = await params;
  return handleRecoveryAction(request, legacyRecoveryRoute(project), step);
}
