"use client";

import { useCallback, useEffect, useState } from "react";

import {
  projectSpecListResponseSchema,
  type ProjectSpecSummary,
} from "@/types/specs";

export function useProjectSpecs(projectId: string) {
  const [specs, setSpecs] = useState<ProjectSpecSummary[] | undefined>(
    undefined
  );
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    void fetch(`/api/projects/${projectId}/specs`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const body: unknown = await response.json().catch(() => null);
        const parsed = projectSpecListResponseSchema.safeParse(body);
        if (!response.ok || !parsed.success) {
          throw new Error("Spec list request failed");
        }
        if (!cancelled) {
          setSpecs(parsed.data.specs);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSpecs([]);
          setError("Could not load specs.");
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [projectId, version]);

  return {
    specs: specs ?? [],
    loading: specs === undefined,
    error,
    reload,
  };
}
