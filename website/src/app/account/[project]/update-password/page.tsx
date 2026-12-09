import Link from "next/link";
import { notFound } from "next/navigation";
import { RecoveryForm } from "../../recovery-form";
import { RecoveryPage } from "../../recovery-page";
import { isProject, readRecovery } from "../../recovery-server";

export default async function UpdatePassword({ params }: { params: Promise<{ project: string }> }) {
  const { project } = await params;
  if (!isProject(project)) notFound();
  const hasRecovery = Boolean(await readRecovery(project));
  return (
    <RecoveryPage title="Choose a new password">
      <RecoveryForm project={project} step="update" hasRecovery={hasRecovery} />
      <Link href={`/account/${project}/forgot-password`}>Request another email</Link>
    </RecoveryPage>
  );
}
