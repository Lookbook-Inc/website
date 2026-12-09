import type { Metadata } from "next";
import { editsRecoveryRoute } from "@/app/account/recovery-routes";
import { PublicRecoveryPage } from "@/app/account/recovery-steps";

export const metadata: Metadata = {
  title: "Edits account recovery",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function EditsRecovery({ params }: { params: Promise<{ step?: string[] }> }) {
  return <PublicRecoveryPage route={editsRecoveryRoute} steps={(await params).step} />;
}
