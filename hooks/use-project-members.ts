"use client";

import { useEffect, useState } from "react";

import type { MemberView } from "@/lib/collaborators";

export function useProjectMembers(projectId: string, enabled: boolean) {
  const [members, setMembers] = useState<MemberView[] | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loading = enabled && members === undefined;

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let cancelled = false;
    void fetch(`/api/projects/${projectId}/collaborators`)
      .then(async (res) => {
        const body = (await res.json().catch(() => null)) as {
          members?: MemberView[];
        } | null;
        if (!res.ok) {
          throw new Error();
        }
        if (!cancelled) {
          setMembers(body?.members ?? []);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMembers([]);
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
        collaborator?: MemberView;
        error?: string;
      } | null;
      if (!res.ok) {
        setError(body?.error ?? "Could not invite collaborator.");
        return false;
      }
      const collaborator = body?.collaborator;
      if (collaborator) {
        setMembers((list) => [...(list ?? []), collaborator]);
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
      setMembers((list) =>
        (list ?? []).filter((member) => member.id !== collaboratorId)
      );
    } finally {
      setPending(false);
    }
  };

  return {
    members: members ?? [],
    loading,
    pending,
    error,
    invite,
    remove,
  };
}
