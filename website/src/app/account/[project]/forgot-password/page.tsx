import { notFound } from "next/navigation";
import { RecoveryForm } from "../../recovery-form";
import { RecoveryPage } from "../../recovery-page";
import { isProject, recoveryEnabled } from "../../recovery-server";

export default async function ForgotPassword({ params }: { params: Promise<{ project: string }> }) {
  const { project } = await params;
  if (!isProject(project)) notFound();
  return (
    <RecoveryPage title="Reset your password">
      {recoveryEnabled(project) ? (
        <>
          <p>Enter the email address you use to sign in to Lookbook.</p>
          <RecoveryForm project={project} step="request" />
        </>
      ) : <p>Password recovery is unavailable right now. Try again later.</p>}
    </RecoveryPage>
  );
}
