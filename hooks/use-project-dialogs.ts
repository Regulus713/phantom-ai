import { useState } from "react";

import type { MockProject } from "@/lib/mock-projects";
import { slugify } from "@/lib/slug";

export type ProjectDialogKind = "create" | "rename" | "delete" | null;

export function useProjectDialogs() {
  const [dialog, setDialog] = useState<ProjectDialogKind>(null);
  const [target, setTarget] = useState<MockProject | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const openCreate = () => {
    setTarget(null);
    setName("");
    setError(null);
    setDialog("create");
  };

  const openRename = (project: MockProject) => {
    setTarget(project);
    setName(project.name);
    setError(null);
    setDialog("rename");
  };

  const openDelete = (project: MockProject) => {
    setTarget(project);
    setName(project.name);
    setError(null);
    setDialog("delete");
  };

  const close = () => {
    setDialog(null);
    setTarget(null);
    setName("");
    setError(null);
    setLoading(false);
  };

  const updateName = (value: string) => {
    setName(value);
    if (error) {
      setError(null);
    }
  };

  const slug = slugify(name);

  const submit = async () => {
    if (dialog !== "delete" && !name.trim()) {
      setError("Enter a project name.");
      return;
    }
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    close();
  };

  return {
    dialog,
    target,
    name,
    setName: updateName,
    slug,
    error,
    loading,
    openCreate,
    openRename,
    openDelete,
    close,
    submit,
  };
}

export type ProjectDialogs = ReturnType<typeof useProjectDialogs>;
