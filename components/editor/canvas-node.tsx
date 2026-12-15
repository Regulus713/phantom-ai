"use client"

import type { NodeProps } from "@xyflow/react"

import type { CanvasNode } from "@/types/canvas"

function CanvasNodeRenderer({ data }: NodeProps<CanvasNode>) {
  return (
    <div
      className="flex h-full w-full items-center justify-center rounded-lg border border-subtle-border px-3"
      style={{ backgroundColor: data.color.fill, color: data.color.text }}
    >
      <span className="truncate text-sm">{data.label}</span>
    </div>
  )
}

export { CanvasNodeRenderer }
