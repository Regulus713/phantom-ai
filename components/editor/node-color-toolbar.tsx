"use client"

import * as React from "react"
import { NodeToolbar, Position, useReactFlow } from "@xyflow/react"

import { cn } from "@/lib/utils"
import {
  NODE_COLORS,
  type CanvasEdge,
  type CanvasNode,
  type NodeColor,
} from "@/types/canvas"

interface NodeColorToolbarProps {
  nodeId: string
  color: NodeColor
  visible: boolean
}

function NodeColorToolbar({ nodeId, color, visible }: NodeColorToolbarProps) {
  const { updateNodeData } = useReactFlow<CanvasNode, CanvasEdge>()

  return (
    <NodeToolbar isVisible={visible} position={Position.Top} offset={8}>
      <div className="nodrag nopan nowheel flex origin-bottom scale-[126.5%] items-center gap-1 rounded-full border border-surface-border bg-surface/90 px-1.5 py-1 backdrop-blur">
        {NODE_COLORS.map((pair) => {
          const active = pair.fill === color.fill
          return (
            <button
              key={pair.fill}
              type="button"
              aria-label={`Set node color ${pair.fill}`}
              onClick={() => updateNodeData(nodeId, { color: pair })}
              className={cn(
                "flex size-4 items-center justify-center rounded-full transition-shadow hover:shadow-[0_0_6px_var(--swatch-glow)]",
                active ? "ring-2 ring-brand" : "ring-1 ring-subtle-border"
              )}
              style={
                {
                  backgroundColor: pair.fill,
                  "--swatch-glow": `${pair.text}66`,
                } as React.CSSProperties
              }
            >
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: pair.text }}
              />
            </button>
          )
        })}
      </div>
    </NodeToolbar>
  )
}

export { NodeColorToolbar }
