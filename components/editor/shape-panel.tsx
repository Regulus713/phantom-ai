"use client"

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
  DEFAULT_NODE_SIZES,
  NODE_SHAPES,
  SHAPE_DRAG_MIME,
  type NodeShape,
  type ShapeDragPayload,
} from "@/types/canvas"

const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: Square,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Database,
  hexagon: Hexagon,
}

function ShapePanel() {
  const onDragStart =
    (shape: NodeShape) => (event: React.DragEvent<HTMLButtonElement>) => {
      const payload: ShapeDragPayload = { shape, ...DEFAULT_NODE_SIZES[shape] }
      event.dataTransfer.setData(SHAPE_DRAG_MIME, JSON.stringify(payload))
      event.dataTransfer.effectAllowed = "move"
    }

  return (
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
  )
}

export { ShapePanel }
