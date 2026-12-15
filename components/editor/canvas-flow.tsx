"use client"

import * as React from "react"
import {
  Background,
  BackgroundVariant,
  type Connection,
  ConnectionMode,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react"
import { useLiveblocksFlow } from "@liveblocks/react-flow"
import "@xyflow/react/dist/style.css"

import {
  DEFAULT_NODE_COLOR,
  NODE_SHAPES,
  SHAPE_DRAG_MIME,
  type CanvasEdge,
  type CanvasNode,
  type NodeShape,
  type ShapeDragPayload,
} from "@/types/canvas"

import { CanvasEdgeRenderer, EdgeEditingContext } from "./canvas-edge"
import { CanvasNodeRenderer } from "./canvas-node"
import { ShapePanel } from "./shape-panel"

const nodeTypes = { canvasNode: CanvasNodeRenderer }
const edgeTypes = { canvasEdge: CanvasEdgeRenderer }

function readDragPayload(raw: string): ShapeDragPayload | null {
  try {
    const payload = JSON.parse(raw) as Partial<ShapeDragPayload> | null
    if (
      !payload ||
      typeof payload.shape !== "string" ||
      !NODE_SHAPES.includes(payload.shape as NodeShape) ||
      typeof payload.width !== "number" ||
      typeof payload.height !== "number"
    ) {
      return null
    }
    return payload as ShapeDragPayload
  } catch {
    return null
  }
}

function Flow() {
  const { screenToFlowPosition } = useReactFlow()
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    })
  const nodeCounter = React.useRef(0)
  const [editingEdgeId, setEditingEdgeId] = React.useState<string | null>(null)

  const onConnectEdges = (connection: Connection) => {
    onConnect({
      ...connection,
      type: "canvasEdge",
      interactionWidth: 24,
    } as Connection)
  }

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
  }

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    const payload = readDragPayload(event.dataTransfer.getData(SHAPE_DRAG_MIME))
    if (!payload) {
      return
    }

    const position = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    })
    const node: CanvasNode = {
      id: `${payload.shape}-${Date.now()}-${nodeCounter.current++}`,
      type: "canvasNode",
      position,
      width: payload.width,
      height: payload.height,
      data: {
        label: "",
        color: DEFAULT_NODE_COLOR,
        shape: payload.shape,
      },
    }

    onNodesChange([{ type: "add", item: node }])
  }

  return (
    <EdgeEditingContext.Provider value={{ editingEdgeId, setEditingEdgeId }}>
      <div
        className="h-full w-full"
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnectEdges}
          onDelete={onDelete}
          onEdgeDoubleClick={(_event, edge) => setEditingEdgeId(edge.id)}
          connectionMode={ConnectionMode.Loose}
          colorMode="dark"
          fitView
        >
          <Background variant={BackgroundVariant.Dots} gap={16} />
          <MiniMap
            bgColor="var(--bg-surface)"
            maskColor="var(--bg-elevated)"
            nodeColor="var(--border-subtle)"
          />
          <Panel position="bottom-center">
            <ShapePanel />
          </Panel>
        </ReactFlow>
      </div>
    </EdgeEditingContext.Provider>
  )
}

function CanvasFlow() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  )
}

export { CanvasFlow }
