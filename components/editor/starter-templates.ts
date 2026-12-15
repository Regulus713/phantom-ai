import {
  DEFAULT_NODE_SIZES,
  NODE_COLORS,
  type CanvasEdge,
  type CanvasNode,
  type NodeColor,
  type NodeShape,
} from "@/types/canvas"

interface CanvasTemplate {
  id: string
  name: string
  description: string
  nodes: CanvasNode[]
  edges: CanvasEdge[]
}

const CANVAS_TEMPLATE_EVENT = "phantom:apply-canvas-template"

function applyCanvasTemplate(template: CanvasTemplate) {
  window.dispatchEvent(
    new CustomEvent<CanvasTemplate>(CANVAS_TEMPLATE_EVENT, {
      detail: template,
    })
  )
}

function templateNode(
  id: string,
  shape: NodeShape,
  label: string,
  color: NodeColor,
  x: number,
  y: number
): CanvasNode {
  const { width, height } = DEFAULT_NODE_SIZES[shape]
  return {
    id,
    type: "canvasNode",
    position: { x, y },
    width,
    height,
    data: { label, color, shape },
  }
}

function templateEdge(
  source: string,
  target: string,
  sourceHandle = "right",
  targetHandle = "left"
): CanvasEdge {
  return {
    id: `edge-${source}-${sourceHandle}-${target}-${targetHandle}`,
    type: "canvasEdge",
    source,
    sourceHandle,
    target,
    targetHandle,
  }
}

const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: "microservices",
    name: "Microservices",
    description: "API gateway fanning out to services with backing databases.",
    nodes: [
      templateNode("api-gateway", "rectangle", "API Gateway", NODE_COLORS[1], 300, 0),
      templateNode("auth-service", "rectangle", "Auth Service", NODE_COLORS[2], 60, 150),
      templateNode("user-service", "rectangle", "User Service", NODE_COLORS[2], 300, 150),
      templateNode("order-service", "rectangle", "Order Service", NODE_COLORS[2], 540, 150),
      templateNode("auth-db", "cylinder", "Auth DB", NODE_COLORS[7], 60, 320),
      templateNode("orders-db", "cylinder", "Orders DB", NODE_COLORS[7], 540, 320),
    ],
    edges: [
      templateEdge("api-gateway", "auth-service", "bottom", "top"),
      templateEdge("api-gateway", "user-service", "bottom", "top"),
      templateEdge("api-gateway", "order-service", "bottom", "top"),
      templateEdge("auth-service", "auth-db", "bottom", "top"),
      templateEdge("order-service", "orders-db", "bottom", "top"),
    ],
  },
  {
    id: "ci-cd-pipeline",
    name: "CI/CD Pipeline",
    description: "Repo to production: build, test gate, staging, and rollout.",
    nodes: [
      templateNode("git-repo", "rectangle", "Git Repo", NODE_COLORS[0], 0, 100),
      templateNode("build", "rectangle", "Build", NODE_COLORS[1], 220, 100),
      templateNode("test", "diamond", "Tests Pass?", NODE_COLORS[3], 450, 40),
      templateNode("staging", "pill", "Staging", NODE_COLORS[2], 700, 110),
      templateNode("production", "pill", "Production", NODE_COLORS[6], 920, 110),
      templateNode("notify", "pill", "Notify Team", NODE_COLORS[5], 460, 300),
    ],
    edges: [
      templateEdge("git-repo", "build"),
      templateEdge("build", "test"),
      templateEdge("test", "staging"),
      templateEdge("staging", "production"),
      templateEdge("test", "notify", "bottom", "top"),
      templateEdge("test", "build", "left", "right"),
    ],
  },
  {
    id: "event-driven",
    name: "Event-Driven System",
    description: "Producers publish to an event bus consumed by async workers.",
    nodes: [
      templateNode("web-app", "rectangle", "Web App", NODE_COLORS[1], 0, 40),
      templateNode("mobile-app", "rectangle", "Mobile App", NODE_COLORS[1], 0, 200),
      templateNode("event-bus", "pill", "Event Bus", NODE_COLORS[3], 280, 120),
      templateNode("notifications", "pill", "Notifications", NODE_COLORS[5], 540, 20),
      templateNode("analytics", "pill", "Analytics", NODE_COLORS[2], 540, 120),
      templateNode("billing", "pill", "Billing", NODE_COLORS[6], 540, 220),
      templateNode("dlq", "cylinder", "DLQ", NODE_COLORS[4], 290, 320),
    ],
    edges: [
      templateEdge("web-app", "event-bus"),
      templateEdge("mobile-app", "event-bus"),
      templateEdge("event-bus", "notifications"),
      templateEdge("event-bus", "analytics"),
      templateEdge("event-bus", "billing"),
      templateEdge("event-bus", "dlq", "bottom", "top"),
    ],
  },
]

export {
  CANVAS_TEMPLATE_EVENT,
  CANVAS_TEMPLATES,
  applyCanvasTemplate,
}
export type { CanvasTemplate }
