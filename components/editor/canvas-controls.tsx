"use client"

import {
  Maximize,
  Minus,
  Plus,
  Redo2,
  Undo2,
} from "lucide-react"
import { useCanRedo, useCanUndo, useRedo, useUndo } from "@liveblocks/react"
import { useReactFlow } from "@xyflow/react"

import { Button } from "@/components/ui/button"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"

const ZOOM_DURATION = 200

function CanvasControls() {
  const reactFlow = useReactFlow()
  const undo = useUndo()
  const redo = useRedo()
  const canUndo = useCanUndo()
  const canRedo = useCanRedo()

  useKeyboardShortcuts(reactFlow, undo, redo)

  return (
    <div className="nodrag nopan nowheel flex items-center gap-1 rounded-full border border-surface-border bg-surface/90 px-1.5 py-1 backdrop-blur">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Zoom out"
        title="Zoom out"
        onClick={() => void reactFlow.zoomOut({ duration: ZOOM_DURATION })}
      >
        <Minus className="size-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Fit view"
        title="Fit view"
        onClick={() => void reactFlow.fitView({ duration: ZOOM_DURATION })}
      >
        <Maximize className="size-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Zoom in"
        title="Zoom in"
        onClick={() => void reactFlow.zoomIn({ duration: ZOOM_DURATION })}
      >
        <Plus className="size-5" />
      </Button>
      <div className="mx-0.5 h-4 w-px bg-surface-border" />
      <Button
        variant="ghost"
        size="icon"
        aria-label="Undo"
        title="Undo"
        disabled={!canUndo}
        onClick={undo}
      >
        <Undo2 className="size-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Redo"
        title="Redo"
        disabled={!canRedo}
        onClick={redo}
      >
        <Redo2 className="size-5" />
      </Button>
    </div>
  )
}

export { CanvasControls }
