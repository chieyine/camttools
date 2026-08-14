const workspaceUrl = process.env.NEXT_PUBLIC_WORKSPACE_URL ?? "https://app.camttools.com";
export function WorkspaceCallout({ label = "Open the private workspace" }: { readonly label?: string }) {
  return <aside className="workspace-callout"><div><strong>Your file stays in the workspace</strong><p>No account, statement-processing API, advertising, or third-party analytics.</p></div><a className="button primary" href={workspaceUrl}>{label}</a></aside>;
}
