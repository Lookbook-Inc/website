import Link from "next/link";
import { notFound } from "next/navigation";
import { RecoveryForm } from "../../recovery-form";
import { RecoveryPage } from "../../recovery-page";
import { isProject, recoveryEnabled } from "../../recovery-server";

export default async function RecoveryLink({ params }: { params: Promise<{ project: string }> }) {
  const { project } = await params;
  if (!isProject(project)) notFound();
  return (
    <RecoveryPage title="Reset your password">
      {recoveryEnabled(project) ? (
        <>
          <p>Continue to choose a new password for your Lookbook account.</p>
          <RecoveryForm project={project} step="verify" />
          <Link href={`/account/${project}/forgot-password`}>Request another email</Link>
        </>
      ) : <p>Password recovery is unavailable right now. Try again later.</p>}
    </RecoveryPage>
  );
}
