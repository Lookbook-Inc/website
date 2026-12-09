import { handleRecoveryAction } from "@/app/account/recovery-handler";
import { editsRecoveryRoute } from "@/app/account/recovery-routes";

export async function POST(request: Request, { params }: { params: Promise<{ step: string }> }) {
  return handleRecoveryAction(request, editsRecoveryRoute, (await params).step);
}
