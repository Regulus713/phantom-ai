"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import type { Project } from "@/generated/prisma/client";
import { slugify } from "@/lib/slug";

export type ProjectDialogKind = "create" | "rename" | "delete" | null;

function shortId() {
  return Math.random().toString(36).slice(2, 8);
}

export function useProjectActions() {
  const router = useRouter();
  const pathname = usePathname();

  const [dialog, setDialog] = useState<ProjectDialogKind>(null);
  const [target, setTarget] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [suffix, setSuffix] = useState(shortId);

  const openCreate = () => {
    setTarget(null);
    setName("");
    setError(null);
    setSuffix(shortId());
    setDialog("create");
  };

  const openRename = (project: Project) => {
    setTarget(project);
    setName(project.name);
    setError(null);
    setDialog("rename");
  };

  const openDelete = (project: Project) => {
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
  const roomId = `${slug || "untitled"}-${suffix}`;

  const submit = async () => {
    if (dialog !== "delete" && !name.trim()) {
      setError("Enter a project name.");
      return;
    }

    setLoading(true);
    try {
      if (dialog === "create") {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: roomId, name: name.trim() }),
        });
        if (!res.ok) {
          setError("Could not create the project.");
          return;
        }
        close();
        router.refresh();
        router.push(`/editor/${roomId}`);
        return;
      }

      if (!target) {
        return;
      }

      if (dialog === "rename") {
        const res = await fetch(`/api/projects/${target.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim() }),
        });
        if (!res.ok) {
          setError("Could not rename the project.");
          return;
        }
        close();
        router.refresh();
        return;
      }

      if (dialog === "delete") {
        const res = await fetch(`/api/projects/${target.id}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          setError("Could not delete the project.");
          return;
        }
        const activeId = pathname.startsWith("/editor/")
          ? pathname.split("/")[2]
          : null;
        close();
        router.refresh();
        if (activeId === target.id) {
          router.push("/editor");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    dialog,
    target,
    name,
    setName: updateName,
    slug,
    roomId,
    error,
    loading,
    openCreate,
    openRename,
    openDelete,
    close,
    submit,
  };
}

export type ProjectActions = ReturnType<typeof useProjectActions>;
