"use client";

import { useEffect, useState } from "react";

import type { CollaboratorView } from "@/lib/collaborators";

export function useCollaborators(projectId: string, enabled: boolean) {
  const [collaborators, setCollaborators] = useState<
    CollaboratorView[] | undefined
  >(undefined);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loading = enabled && collaborators === undefined;

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let cancelled = false;
    void fetch(`/api/projects/${projectId}/collaborators`)
      .then(async (res) => {
        const body = (await res.json().catch(() => null)) as {
          collaborators?: CollaboratorView[];
        } | null;
        if (!res.ok) {
          throw new Error();
        }
        if (!cancelled) {
          setCollaborators(body?.collaborators ?? []);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCollaborators([]);
          setError("Could not load collaborators.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, enabled]);

  const invite = async (email: string) => {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/collaborators`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = (await res.json().catch(() => null)) as {
        collaborator?: CollaboratorView;
        error?: string;
      } | null;
      if (!res.ok) {
        setError(body?.error ?? "Could not invite collaborator.");
        return false;
      }
      const collaborator = body?.collaborator;
      if (collaborator) {
        setCollaborators((list) => [...(list ?? []), collaborator]);
      }
      return true;
    } finally {
      setPending(false);
    }
  };

  const remove = async (collaboratorId: string) => {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/projects/${projectId}/collaborators/${collaboratorId}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setError("Could not remove collaborator.");
        return;
      }
      setCollaborators((list) =>
        (list ?? []).filter(
          (collaborator) => collaborator.id !== collaboratorId
        )
      );
    } finally {
      setPending(false);
    }
  };

  return {
    collaborators: collaborators ?? [],
    loading,
    pending,
    error,
    invite,
    remove,
  };
}
