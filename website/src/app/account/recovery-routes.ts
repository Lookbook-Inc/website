export type Project = "testing" | "mvp";

export type RecoveryRoute = {
  project: Project;
  appName: string;
  basePath: string;
  linkPath: string;
  cookieName: string;
};

export const editsRecoveryRoute: RecoveryRoute = {
  project: "testing",
  appName: "Edits",
  basePath: "/edits/account/recovery",
  linkPath: "/edits/account/recovery",
  cookieName: "lookbook-edits-recovery",
};

export const lookbookRecoveryRoute: RecoveryRoute = {
  project: "mvp",
  appName: "Lookbook",
  basePath: "/account/recovery",
  linkPath: "/account/recovery",
  cookieName: "lookbook-default-recovery",
};

export function legacyRecoveryRoute(project: string): RecoveryRoute | undefined {
  if (project !== "testing" && project !== "mvp") return undefined;
  const basePath = `/account/${project}`;
  return {
    project,
    appName: "Lookbook",
    basePath,
    linkPath: `${basePath}/recovery`,
    cookieName: `lookbook-${project}-recovery`,
  };
}
