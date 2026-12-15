"use client"

import * as React from "react"
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
  type EdgeProps,
  Position,
} from "@xyflow/react"

import type { CanvasEdge, CanvasNode } from "@/types/canvas"

const EdgeEditingContext = React.createContext<{
  editingEdgeId: string | null
  setEditingEdgeId: (id: string | null) => void
}>({ editingEdgeId: null, setEditingEdgeId: () => {} })

const ARROW_LENGTH = 9
const ARROW_HALF = 4.5

function arrowHeadPath(x: number, y: number, position: Position): string {
  switch (position) {
    case Position.Right:
      return `M${x},${y} L${x + ARROW_LENGTH},${y - ARROW_HALF} L${x + ARROW_LENGTH},${y + ARROW_HALF} Z`
    case Position.Top:
      return `M${x},${y} L${x - ARROW_HALF},${y - ARROW_LENGTH} L${x + ARROW_HALF},${y - ARROW_LENGTH} Z`
    case Position.Bottom:
      return `M${x},${y} L${x - ARROW_HALF},${y + ARROW_LENGTH} L${x + ARROW_HALF},${y + ARROW_LENGTH} Z`
    default:
      return `M${x},${y} L${x - ARROW_LENGTH},${y - ARROW_HALF} L${x - ARROW_LENGTH},${y + ARROW_HALF} Z`
  }
}

interface EdgeLabelInputProps {
  initial: string
  onCommit: (value: string) => void
}

function EdgeLabelInput({ initial, onCommit }: EdgeLabelInputProps) {
  const [draft, setDraft] = React.useState(initial)

  return (
    <input
      autoFocus
      value={draft}
      size={Math.max(4, draft.length + 1)}
      className="rounded-full border border-surface-border bg-surface px-2 py-0.5 text-center text-xs text-copy-primary outline-none"
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => onCommit(draft)}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.key === "Enter" || event.key === "Escape") {
          onCommit(draft)
        }
      }}
    />
  )
}

function CanvasEdgeRenderer({
  id,
  data,
  selected,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
}: EdgeProps<CanvasEdge>) {
  const { updateEdgeData } = useReactFlow<CanvasNode, CanvasEdge>()
  const { editingEdgeId, setEditingEdgeId } = React.useContext(EdgeEditingContext)
  const editing = editingEdgeId === id

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 8,
  })

  const label = data?.label ?? ""

  return (
    <>
      <BaseEdge id={id} path={edgePath} className="canvas-edge-path" />
      <path
        className="canvas-edge-arrow"
        d={arrowHeadPath(targetX, targetY, targetPosition)}
      />
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan nowheel pointer-events-auto absolute"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
          }}
        >
          {editing ? (
            <EdgeLabelInput
              initial={label}
              onCommit={(value) => {
                updateEdgeData(id, { label: value.trim() })
                setEditingEdgeId(null)
              }}
            />
          ) : label ? (
            <span
              onDoubleClick={() => setEditingEdgeId(id)}
              className="block cursor-text rounded-full border border-surface-border bg-surface px-2 py-0.5 text-xs text-copy-secondary"
            >
              {label}
            </span>
          ) : selected ? (
            <span className="block select-none text-[10px] text-copy-muted opacity-70">
              Double-click to label
            </span>
          ) : null}
        </div>
      </EdgeLabelRenderer>
    </>
  )
}

export { CanvasEdgeRenderer, EdgeEditingContext }
