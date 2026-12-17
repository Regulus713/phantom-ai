"use client"

import * as React from "react"
import {
  Background,
  BackgroundVariant,
  type Connection,
  ConnectionMode,
  type EdgeChange,
  type NodeChange,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdges,
  useNodes,
  useReactFlow,
} from "@xyflow/react"
import { useLiveblocksFlow } from "@liveblocks/react-flow"
import { useRoom, useUpdateMyPresence } from "@liveblocks/react"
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
import { useCanvasAutosave } from "@/hooks/use-canvas-autosave"
import { isEditableTarget } from "@/hooks/use-keyboard-shortcuts"

import { CanvasAgentStatus } from "./canvas-agent-status"
import { CanvasControls } from "./canvas-controls"
import { CanvasPresence } from "./canvas-presence"
import {
  CANVAS_TEMPLATE_EVENT,
  type CanvasTemplate,
} from "./starter-templates"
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
      typeof payload.height !== "number" ||
      typeof payload.offsetX !== "number" ||
      typeof payload.offsetY !== "number"
    ) {
      return null
    }
    return payload as ShapeDragPayload
  } catch {
    return null
  }
}

function Flow({
  projectId,
  canvasUrl,
}: {
  projectId: string
  canvasUrl: string | null
}) {
  const { screenToFlowPosition, fitView } = useReactFlow()
  const room = useRoom()
  const updateMyPresence = useUpdateMyPresence()
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    })
  const nodeCounter = React.useRef(0)
  const [editingEdgeId, setEditingEdgeId] = React.useState<string | null>(null)

  useCanvasAutosave(projectId, nodes, edges)

  const latestNodes = React.useRef(nodes)
  const latestEdges = React.useRef(edges)
  React.useEffect(() => {
    latestNodes.current = nodes
    latestEdges.current = edges
  }, [nodes, edges])

  const loadAttempted = React.useRef(false)
  React.useEffect(() => {
    if (loadAttempted.current || !canvasUrl) {
      return
    }
    if (nodes.length > 0 || edges.length > 0) {
      loadAttempted.current = true
      return
    }
    loadAttempted.current = true

    fetch(`/api/projects/${projectId}/canvas`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const canvas = data?.canvas as {
          nodes?: CanvasNode[]
          edges?: CanvasEdge[]
        } | null
        if (!canvas) {
          return
        }
        if (
          latestNodes.current.length > 0 ||
          latestEdges.current.length > 0
        ) {
          return
        }
        room.batch(() => {
          onNodesChange(
            (canvas.nodes ?? []).map(
              (node): NodeChange<CanvasNode> => ({ type: "add", item: node })
            )
          )
          onEdgesChange(
            (canvas.edges ?? []).map(
              (edge): EdgeChange<CanvasEdge> => ({ type: "add", item: edge })
            )
          )
        })
        requestAnimationFrame(() => void fitView({ duration: 200 }))
      })
      .catch(() => {})
  }, [
    projectId,
    canvasUrl,
    nodes.length,
    edges.length,
    room,
    onNodesChange,
    onEdgesChange,
    fitView,
  ])

  // Node drags swallow mousemove before it reaches the pane, so drag
  // callbacks also report the cursor to keep it in sync for other users.
  const updateCursor = (event: React.MouseEvent | MouseEvent | TouchEvent) => {
    const point = "touches" in event ? event.touches[0] : event
    if (!point) {
      return
    }
    updateMyPresence({
      cursor: screenToFlowPosition({ x: point.clientX, y: point.clientY }),
    })
  }

  const flowNodes = useNodes<CanvasNode>()
  const flowEdges = useEdges<CanvasEdge>()

  const onCanvasKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Delete" && event.key !== "Backspace") {
      return
    }
    if (isEditableTarget(event.target)) {
      return
    }

    const selectedNodes = flowNodes.filter((node) => node.selected)
    const selectedNodeIds = new Set(selectedNodes.map((node) => node.id))
    const selectedEdges = flowEdges.filter(
      (edge) =>
        edge.selected ||
        selectedNodeIds.has(edge.source) ||
        selectedNodeIds.has(edge.target)
    )
    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      return
    }

    event.preventDefault()
    onDelete({ nodes: selectedNodes, edges: selectedEdges })
  }

  const onConnectEdges = (connection: Connection) => {
    onConnect({
      ...connection,
      type: "canvasEdge",
      interactionWidth: 24,
    } as Connection)
  }

  React.useEffect(() => {
    const onTemplateImport = (event: Event) => {
      const template = (event as CustomEvent<CanvasTemplate>).detail
      if (!template) {
        return
      }

      room.batch(() => {
        onNodesChange(
          nodes.map(
            (node): NodeChange<CanvasNode> => ({ type: "remove", id: node.id })
          )
        )
        onEdgesChange(
          edges.map(
            (edge): EdgeChange<CanvasEdge> => ({ type: "remove", id: edge.id })
          )
        )
        onNodesChange(
          template.nodes.map(
            (node): NodeChange<CanvasNode> => ({ type: "add", item: node })
          )
        )
        onEdgesChange(
          template.edges.map(
            (edge): EdgeChange<CanvasEdge> => ({ type: "add", item: edge })
          )
        )
      })
      requestAnimationFrame(() => void fitView({ duration: 200 }))
    }

    window.addEventListener(CANVAS_TEMPLATE_EVENT, onTemplateImport)
    return () =>
      window.removeEventListener(CANVAS_TEMPLATE_EVENT, onTemplateImport)
  }, [room, nodes, edges, onNodesChange, onEdgesChange, fitView])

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

    // screenToFlowPosition subtracts the canvas container's bounding rect and
    // undoes the current pan/zoom; the grab offset (in node units) then shifts
    // the node so the point the user grabbed lands under the cursor.
    const dropPoint = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    })
    const position = {
      x: dropPoint.x - payload.offsetX,
      y: dropPoint.y - payload.offsetY,
    }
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
        className="h-full w-full outline-none"
        tabIndex={-1}
        onKeyDown={onCanvasKeyDown}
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
          deleteKeyCode={null}
          onEdgeDoubleClick={(_event, edge) => setEditingEdgeId(edge.id)}
          onMouseMove={updateCursor}
          onNodeDrag={updateCursor}
          onSelectionDrag={updateCursor}
          onMouseLeave={() => updateMyPresence({ cursor: null })}
          connectionMode={ConnectionMode.Loose}
          colorMode="dark"
          fitView
        >
          <Background variant={BackgroundVariant.Dots} gap={16} />
          <Panel position="bottom-left">
            <CanvasControls />
          </Panel>
          <Panel position="bottom-center">
            <ShapePanel />
          </Panel>
          <CanvasPresence />
          <CanvasAgentStatus />
        </ReactFlow>
      </div>
    </EdgeEditingContext.Provider>
  )
}

function CanvasFlow({
  roomId,
  canvasUrl,
}: {
  roomId: string
  canvasUrl: string | null
}) {
  return (
    <ReactFlowProvider>
      <Flow projectId={roomId} canvasUrl={canvasUrl} />
    </ReactFlowProvider>
  )
}

export { CanvasFlow }
