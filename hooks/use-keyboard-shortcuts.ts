"use client";

import { useEffect } from "react";

import type { ReactFlowInstance } from "@xyflow/react";

type CanvasViewport = Pick<
  ReactFlowInstance,
  "zoomIn" | "zoomOut" | "fitView"
>;

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

export function useKeyboardShortcuts(
  instance: CanvasViewport,
  undo: () => void,
  redo: () => void
) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) || event.isComposing) {
        return;
      }

      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (mod && key === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if (mod && key === "y") {
        event.preventDefault();
        redo();
      } else if (!mod && (key === "+" || key === "=")) {
        event.preventDefault();
        void instance.zoomIn({ duration: 200 });
      } else if (!mod && key === "-") {
        event.preventDefault();
        void instance.zoomOut({ duration: 200 });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [instance, undo, redo]);
}
