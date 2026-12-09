import type { Metadata } from "next";
import { StripLegacyAuthFragment } from "../../account/recovery-form";
import { RecoveryPage } from "../../account/recovery-page";

export const metadata: Metadata = {
  title: "Lookbook email confirmation",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ConfirmPage() {
  return (
    <RecoveryPage title="Continue in Lookbook">
      <StripLegacyAuthFragment />
      <p>Return to the Lookbook app. If it asks you to confirm your email, enter the six-digit code from your inbox.</p>
    </RecoveryPage>
  );
}
