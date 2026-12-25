export function formatSpecCreatedAt(createdAt: string) {
  return new Date(createdAt).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function specDownloadPath(projectId: string, specId: string) {
  return `/api/projects/${projectId}/specs/${specId}/download`;
}
