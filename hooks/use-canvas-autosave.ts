"use client";

import * as React from "react";

import type { CanvasEdge, CanvasNode } from "@/types/canvas";

type CanvasSaveStatus = "saving" | "saved" | "error";

const CANVAS_SAVE_STATUS_EVENT = "phantom:canvas-save-status";
const CANVAS_SAVE_NOW_EVENT = "phantom:canvas-save-now";

const AUTOSAVE_DEBOUNCE_MS = 1500;

function useCanvasAutosave(
  projectId: string,
  nodes: CanvasNode[],
  edges: CanvasEdge[]
) {
  const [status, setStatus] = React.useState<CanvasSaveStatus>("saved");
  const skipFirstRun = React.useRef(true);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const nodesRef = React.useRef(nodes);
  const edgesRef = React.useRef(edges);

  const notify = React.useCallback((next: CanvasSaveStatus) => {
    setStatus(next);
    window.dispatchEvent(
      new CustomEvent(CANVAS_SAVE_STATUS_EVENT, { detail: next })
    );
  }, []);

  React.useEffect(() => {
    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, [nodes, edges]);

  const save = React.useCallback(async () => {
    notify("saving");
    try {
      const response = await fetch(`/api/projects/${projectId}/canvas`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes: nodesRef.current,
          edges: edgesRef.current,
        }),
      });
      notify(response.ok ? "saved" : "error");
    } catch {
      notify("error");
    }
  }, [projectId, notify]);

  React.useEffect(() => {
    const onSaveNow = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      void save();
    };
    window.addEventListener(CANVAS_SAVE_NOW_EVENT, onSaveNow);
    return () =>
      window.removeEventListener(CANVAS_SAVE_NOW_EVENT, onSaveNow);
  }, [save]);

  React.useEffect(() => {
    if (skipFirstRun.current) {
      skipFirstRun.current = false;
      return;
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void save();
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [nodes, edges, save]);

  return status;
}

export {
  CANVAS_SAVE_NOW_EVENT,
  CANVAS_SAVE_STATUS_EVENT,
  useCanvasAutosave,
};
export type { CanvasSaveStatus };
