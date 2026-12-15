import type { NodeColor, NodeShape as NodeShapeValue } from "@/types/canvas"
import { cn } from "@/lib/utils"

const CSS_SHAPES: Partial<Record<NodeShapeValue, string>> = {
  rectangle: "rounded-md",
  pill: "rounded-full",
  circle: "rounded-full",
}

const SVG_PATHS: Partial<Record<NodeShapeValue, string>> = {
  diamond: "M50,2 L98,50 L50,98 L2,50 Z",
  hexagon: "M25,4 L75,4 L98,50 L75,96 L25,96 L2,50 Z",
}

const CYLINDER_BODY =
  "M2,12 L2,88 A48,10 0 0 0 98,88 L98,12 A48,10 0 0 0 2,12 Z"
const CYLINDER_RIM = "M2,12 A48,10 0 0 0 98,12"

interface NodeShapeProps {
  shape: NodeShapeValue
  color: NodeColor
  label?: string
  selected?: boolean
  editing?: boolean
}

function NodeShape({
  shape,
  color,
  label = "",
  selected = false,
  editing = false,
}: NodeShapeProps) {
  const stroke = selected ? "var(--accent-primary)" : "var(--border-subtle)"
  const cssShapeClass = CSS_SHAPES[shape]

  return (
    <div className="relative h-full w-full" style={{ color: color.text }}>
      {cssShapeClass ? (
        <div
          className={cn("h-full w-full border", cssShapeClass)}
          style={{ backgroundColor: color.fill, borderColor: stroke }}
        />
      ) : (
        <svg
          className="h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
        >
          {shape === "cylinder" ? (
            <>
              <path
                d={CYLINDER_BODY}
                fill={color.fill}
                vectorEffect="non-scaling-stroke"
                style={{ stroke, strokeWidth: 1.5 }}
              />
              <path
                d={CYLINDER_RIM}
                fill="none"
                vectorEffect="non-scaling-stroke"
                style={{ stroke, strokeWidth: 1.5 }}
              />
            </>
          ) : (
            <path
              d={SVG_PATHS[shape]}
              fill={color.fill}
              vectorEffect="non-scaling-stroke"
              style={{ stroke, strokeWidth: 1.5 }}
            />
          )}
        </svg>
      )}
      <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center px-3">
        {!editing && (
          <span
            className={cn("truncate text-sm", !label && "text-copy-muted")}
          >
            {label || "Add label"}
          </span>
        )}
      </div>
    </div>
  )
}

export { NodeShape }
