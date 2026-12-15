"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  CANVAS_SAVE_NOW_EVENT,
  CANVAS_SAVE_STATUS_EVENT,
  type CanvasSaveStatus,
} from "@/hooks/use-canvas-autosave"

const REVERT_TO_SAVE_MS = 2000

type SaveLabel = "Save" | "Saving..." | "Saved" | "Error"

function SaveButton() {
  const [label, setLabel] = React.useState<SaveLabel>("Save")
  const revertTimer = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )

  React.useEffect(() => {
    const onStatus = (event: Event) => {
      const next = (event as CustomEvent<CanvasSaveStatus>).detail
      if (next === "saving") {
        setLabel("Saving...")
      } else if (next === "saved" || next === "error") {
        setLabel(next === "saved" ? "Saved" : "Error")
        if (revertTimer.current) {
          clearTimeout(revertTimer.current)
        }
        revertTimer.current = setTimeout(
          () => setLabel("Save"),
          REVERT_TO_SAVE_MS
        )
      }
    }
    window.addEventListener(CANVAS_SAVE_STATUS_EVENT, onStatus)
    return () => {
      window.removeEventListener(CANVAS_SAVE_STATUS_EVENT, onStatus)
      if (revertTimer.current) {
        clearTimeout(revertTimer.current)
      }
    }
  }, [])

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={label === "Saving..."}
      onClick={() =>
        window.dispatchEvent(new CustomEvent(CANVAS_SAVE_NOW_EVENT))
      }
    >
      {label}
    </Button>
  )
}

export { SaveButton }
