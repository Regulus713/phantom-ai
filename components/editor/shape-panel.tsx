"use client"

import * as React from "react"
import {
  Circle,
  Database,
  Diamond,
  Hexagon,
  Pill,
  Square,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DEFAULT_NODE_COLOR,
  DEFAULT_NODE_SIZES,
  NODE_SHAPES,
  SHAPE_DRAG_MIME,
  type NodeShape as NodeShapeValue,
  type ShapeDragPayload,
} from "@/types/canvas"

import { NodeShape } from "./node-shape"

const SHAPE_ICONS: Record<NodeShapeValue, LucideIcon> = {
  rectangle: Square,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Database,
  hexagon: Hexagon,
}

function ShapePanel() {
  const previewRefs = React.useRef<
    Partial<Record<NodeShapeValue, HTMLDivElement | null>>
  >({})

  const onDragStart =
    (shape: NodeShapeValue) => (event: React.DragEvent<HTMLButtonElement>) => {
      const { width, height } = DEFAULT_NODE_SIZES[shape]
      const payload: ShapeDragPayload = {
        shape,
        width,
        height,
        offsetX: width / 2,
        offsetY: height / 2,
      }
      event.dataTransfer.setData(SHAPE_DRAG_MIME, JSON.stringify(payload))
      event.dataTransfer.effectAllowed = "move"

      const preview = previewRefs.current[shape]
      if (preview) {
        event.dataTransfer.setDragImage(
          preview,
          payload.offsetX,
          payload.offsetY
        )
      }
    }

  return (
    <>
      <div className="flex items-center gap-1 rounded-full border border-surface-border bg-surface/90 px-2 py-1.5 backdrop-blur">
        {NODE_SHAPES.map((shape) => {
          const Icon = SHAPE_ICONS[shape]
          return (
            <Button
              key={shape}
              variant="ghost"
              size="icon"
              draggable
              onDragStart={onDragStart(shape)}
              aria-label={`Add ${shape}`}
              title={`Drag to add ${shape}`}
            >
              <Icon className="size-5" />
            </Button>
          )
        })}
      </div>
      {NODE_SHAPES.map((shape) => (
        <div
          key={`preview-${shape}`}
          ref={(element) => {
            previewRefs.current[shape] = element
          }}
          aria-hidden
          className="pointer-events-none fixed -left-[9999px] top-0 opacity-70"
          style={{ ...DEFAULT_NODE_SIZES[shape] }}
        >
          <NodeShape shape={shape} color={DEFAULT_NODE_COLOR} />
        </div>
      ))}
    </>
  )
}

export { ShapePanel }
