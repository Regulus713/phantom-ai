"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { CanvasNode } from "@/types/canvas"

import { CANVAS_TEMPLATES, type CanvasTemplate } from "./starter-templates"

const PREVIEW_PADDING = 16
const PREVIEW_STROKE = "var(--border-subtle)"

interface StarterTemplatesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (template: CanvasTemplate) => void
}

function previewBounds(nodes: CanvasNode[]) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const node of nodes) {
    const width = node.width ?? 160
    const height = node.height ?? 80
    minX = Math.min(minX, node.position.x)
    minY = Math.min(minY, node.position.y)
    maxX = Math.max(maxX, node.position.x + width)
    maxY = Math.max(maxY, node.position.y + height)
  }
  return { minX, minY, maxX, maxY }
}

function PreviewNode({ node }: { node: CanvasNode }) {
  const width = node.width ?? 160
  const height = node.height ?? 80
  const { x, y } = node.position
  const fill = node.data.color.fill

  switch (node.data.shape) {
    case "circle":
      return (
        <ellipse
          cx={x + width / 2}
          cy={y + height / 2}
          rx={width / 2}
          ry={height / 2}
          fill={fill}
          stroke={PREVIEW_STROKE}
          strokeWidth={1.5}
        />
      )
    case "pill":
      return (
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={height / 2}
          fill={fill}
          stroke={PREVIEW_STROKE}
          strokeWidth={1.5}
        />
      )
    case "diamond":
      return (
        <polygon
          points={`${x + width / 2},${y} ${x + width},${y + height / 2} ${x + width / 2},${y + height} ${x},${y + height / 2}`}
          fill={fill}
          stroke={PREVIEW_STROKE}
          strokeWidth={1.5}
        />
      )
    case "hexagon": {
      const inset = width * 0.25
      return (
        <polygon
          points={`${x + inset},${y} ${x + width - inset},${y} ${x + width},${y + height / 2} ${x + width - inset},${y + height} ${x + inset},${y + height} ${x},${y + height / 2}`}
          fill={fill}
          stroke={PREVIEW_STROKE}
          strokeWidth={1.5}
        />
      )
    }
    case "cylinder": {
      const rim = height * 0.12
      const body = `M${x},${y + rim} L${x},${y + height - rim} A${width / 2},${rim} 0 0 0 ${x + width},${y + height - rim} L${x + width},${y + rim} A${width / 2},${rim} 0 0 0 ${x},${y + rim} Z`
      const rimPath = `M${x},${y + rim} A${width / 2},${rim} 0 0 0 ${x + width},${y + rim}`
      return (
        <g>
          <path
            d={body}
            fill={fill}
            stroke={PREVIEW_STROKE}
            strokeWidth={1.5}
          />
          <path
            d={rimPath}
            fill="none"
            stroke={PREVIEW_STROKE}
            strokeWidth={1.5}
          />
        </g>
      )
    }
    default:
      return (
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={8}
          fill={fill}
          stroke={PREVIEW_STROKE}
          strokeWidth={1.5}
        />
      )
  }
}

function TemplatePreview({ template }: { template: CanvasTemplate }) {
  const { minX, minY, maxX, maxY } = previewBounds(template.nodes)
  const nodesById = new Map(template.nodes.map((node) => [node.id, node]))

  return (
    <svg
      viewBox={`${minX - PREVIEW_PADDING} ${minY - PREVIEW_PADDING} ${maxX - minX + PREVIEW_PADDING * 2} ${maxY - minY + PREVIEW_PADDING * 2}`}
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
    >
      {template.edges.map((edge) => {
        const source = nodesById.get(edge.source)
        const target = nodesById.get(edge.target)
        if (!source || !target) {
          return null
        }
        const sourceX = source.position.x + (source.width ?? 160) / 2
        const sourceY = source.position.y + (source.height ?? 80) / 2
        const targetX = target.position.x + (target.width ?? 160) / 2
        const targetY = target.position.y + (target.height ?? 80) / 2
        return (
          <line
            key={edge.id}
            x1={sourceX}
            y1={sourceY}
            x2={targetX}
            y2={targetY}
            stroke={PREVIEW_STROKE}
            strokeWidth={2}
          />
        )
      })}
      {template.nodes.map((node) => (
        <PreviewNode key={node.id} node={node} />
      ))}
    </svg>
  )
}

function StarterTemplatesModal({
  open,
  onOpenChange,
  onImport,
}: StarterTemplatesModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-copy-primary">
            Start from a template
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh]">
          <div className="grid grid-cols-2 gap-3 pr-3">
            {CANVAS_TEMPLATES.map((template) => (
              <div
                key={template.id}
                className="flex flex-col gap-2 rounded-2xl border border-surface-border bg-surface p-3"
              >
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-surface-border bg-base">
                  <TemplatePreview template={template} />
                </div>
                <div className="text-sm font-medium text-copy-primary">
                  {template.name}
                </div>
                <div className="flex-1 text-xs text-copy-muted">
                  {template.description}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="self-start"
                  onClick={() => {
                    onImport(template)
                    onOpenChange(false)
                  }}
                >
                  Import
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export { StarterTemplatesModal }
