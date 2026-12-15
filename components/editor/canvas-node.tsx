"use client"

import * as React from "react"
import {
  Handle,
  NodeResizer,
  Position,
  useReactFlow,
  type NodeProps,
  type ShouldResize,
} from "@xyflow/react"

import {
  DEFAULT_NODE_COLOR,
  type CanvasEdge,
  type CanvasNode,
} from "@/types/canvas"

import { NodeColorToolbar } from "./node-color-toolbar"
import { NodeShape } from "./node-shape"

const MIN_NODE_WIDTH = 64
const MIN_NODE_HEIGHT = 48

// Handles sit just outside the node edge, overlapping the selection border by
// HANDLE_OVERLAP so the white dot (inside its 1px dark ring) touches the line.
const HANDLE_OVERLAP = "2px"

const HANDLE_POSITIONS = [
  {
    id: "top",
    position: Position.Top,
    style: {
      top: 0,
      transform: `translate(-50%, calc(-100% + ${HANDLE_OVERLAP}))`,
    },
  },
  {
    id: "right",
    position: Position.Right,
    style: {
      right: 0,
      transform: `translate(calc(100% - ${HANDLE_OVERLAP}), -50%)`,
    },
  },
  {
    id: "bottom",
    position: Position.Bottom,
    style: {
      bottom: 0,
      transform: `translate(-50%, calc(100% - ${HANDLE_OVERLAP}))`,
    },
  },
  {
    id: "left",
    position: Position.Left,
    style: {
      left: 0,
      transform: `translate(calc(-100% + ${HANDLE_OVERLAP}), -50%)`,
    },
  },
] as const

function CanvasNodeRenderer({
  id,
  data,
  selected,
  width,
  height,
  isConnectable,
}: NodeProps<CanvasNode>) {
  const { updateNodeData } = useReactFlow<CanvasNode, CanvasEdge>()
  const [editing, setEditing] = React.useState(false)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  const shape = data.shape ?? "rectangle"
  const color = data.color ?? DEFAULT_NODE_COLOR
  const label = data.label ?? ""

  const closeEditing = () => setEditing(false)

  React.useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) {
      return
    }
    textarea.style.height = "auto"
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [editing, label, width, height])

  const shouldResize: ShouldResize = (_event, params) => {
    const [dx, dy] = params.direction
    if (dx !== 0 && dy !== 0) {
      return true
    }

    const ratio = width && height ? width / height : 1
    if (dx !== 0) {
      const nextHeight = Math.max(MIN_NODE_HEIGHT, params.width / ratio)
      params.y += (params.height - nextHeight) / 2
      params.height = nextHeight
    } else if (dy !== 0) {
      const nextWidth = Math.max(MIN_NODE_WIDTH, params.height * ratio)
      params.x += (params.width - nextWidth) / 2
      params.width = nextWidth
    }
    return true
  }

  return (
    <div
      className="group relative h-full w-full"
      onDoubleClick={() => setEditing(true)}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={MIN_NODE_WIDTH}
        minHeight={MIN_NODE_HEIGHT}
        shouldResize={shouldResize}
        lineStyle={{ borderColor: "var(--accent-primary)" }}
        handleStyle={{
          width: 6,
          height: 6,
          borderRadius: 2,
          background: "var(--bg-surface)",
          border: "1px solid var(--accent-primary)",
        }}
      />
      <NodeShape
        shape={shape}
        color={color}
        label={label}
        selected={selected}
        editing={editing}
      />
      {HANDLE_POSITIONS.map(({ id: handleId, position, style }) => (
        <Handle
          key={handleId}
          id={handleId}
          type="source"
          position={position}
          isConnectable={isConnectable}
          style={style}
          className="size-[7.2px]! rounded-full! border! border-[var(--bg-base)]! bg-white! opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        />
      ))}
      <NodeColorToolbar nodeId={id} color={color} visible={selected} />
      {editing && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-3">
          <textarea
            ref={textareaRef}
            autoFocus
            rows={1}
            value={label}
            className="nodrag nopan nowheel pointer-events-auto max-h-full w-full resize-none overflow-y-auto bg-transparent text-center text-sm outline-none"
            style={{ color: color.text }}
            onChange={(event) =>
              updateNodeData(id, { label: event.target.value })
            }
            onFocus={(event) => {
              const { length } = event.currentTarget.value
              event.currentTarget.setSelectionRange(length, length)
            }}
            onBlur={closeEditing}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation()
                closeEditing()
              }
            }}
          />
        </div>
      )}
    </div>
  )
}

export { CanvasNodeRenderer }
