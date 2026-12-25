import { generateObject } from "ai";
import { createGoogle } from "@ai-sdk/google";
import { type Liveblocks } from "@liveblocks/node";
import { type MutableFlow, mutateFlow } from "@liveblocks/react-flow/node";
import { logger, metadata, task } from "@trigger.dev/sdk";
import { z } from "zod";

import { getLiveblocks } from "@/lib/liveblocks";
import {
  DEFAULT_NODE_SIZES,
  NODE_COLORS,
  NODE_SHAPES,
  type CanvasEdge,
  type CanvasNode,
} from "@/types/canvas";
import { AI_STATUS_FEED_ID } from "@/types/tasks";

export interface DesignAgentPayload {
  prompt: string;
  roomId: string;
}

const GEMINI_MODEL = "gemini-3.5-flash-lite";
const AI_USER_ID = "phantom-ai";
const AI_USER_INFO = { name: "Phantom AI", color: "#BF7AF0" };
const AI_PRESENCE_TTL = 120;
const AI_PRESENCE_CLEAR_TTL = 2;
const MAX_ACTIONS = 50;
const COLUMN_GAP = 300;
const ROW_GAP = 180;
const ROWS_PER_COLUMN = 4;
const MIN_NODE_WIDTH = 64;
const MIN_NODE_HEIGHT = 48;
const MAX_NODE_DIMENSION = 640;

const positionSchema = z.object({ x: z.number(), y: z.number() });

// NOTE: Gemini's structured output rejects numeric min/max/int bounds and
// array length caps ("too many states"). Keep the schema plain and enforce
// all limits in planOperations instead.
const designActionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("add_node"),
    ref: z.string(),
    label: z.string(),
    shape: z.enum(NODE_SHAPES),
    colorIndex: z.number(),
    position: positionSchema.optional(),
    width: z.number().optional(),
    height: z.number().optional(),
  }),
  z.object({
    type: z.literal("move_node"),
    nodeId: z.string(),
    position: positionSchema,
  }),
  z.object({
    type: z.literal("resize_node"),
    nodeId: z.string(),
    width: z.number(),
    height: z.number(),
  }),
  z.object({
    type: z.literal("update_node_data"),
    nodeId: z.string(),
    label: z.string().optional(),
    shape: z.enum(NODE_SHAPES).optional(),
    colorIndex: z.number().optional(),
  }),
  z.object({
    type: z.literal("delete_node"),
    nodeId: z.string(),
  }),
  z.object({
    type: z.literal("add_edge"),
    source: z.string(),
    target: z.string(),
    label: z.string().optional(),
  }),
  z.object({
    type: z.literal("delete_edge"),
    edgeId: z.string(),
  }),
]);

const designPlanSchema = z.object({
  actions: z.array(designActionSchema),
});

type DesignAction = z.infer<typeof designActionSchema>;

const SYSTEM_PROMPT = `You are the Phantom AI design agent. You translate natural-language system design requests into operations on a collaborative architecture diagram canvas.

Respond with an "actions" array. Available actions:
- add_node { ref, label, shape, colorIndex, position?, width?, height? }
- move_node { nodeId, position }
- resize_node { nodeId, width, height }
- update_node_data { nodeId, label?, shape?, colorIndex? }
- delete_node { nodeId }
- add_edge { source, target, label? }
- delete_edge { edgeId }

Rules:
- nodeId/edgeId refer to existing canvas elements. "ref" is a temporary handle for nodes added in the same response; edges may reference a ref or an existing nodeId for source/target.
- Allowed shapes and their semantics: pill = users/clients/actors, rectangle = services/apps, cylinder = databases/queues/stores, hexagon = external APIs/third-party, diamond = decision/branch points, circle = small utilities/endpoints.
- colorIndex picks from an 8-color palette: 0 neutral, 1 blue core services, 2 purple AI/external integrations, 3 orange async/jobs, 4 red auth/security, 5 pink notifications, 6 green data, 7 teal infra.
- Keep node labels to 1-4 words. Label edges only when it aids clarity (e.g. "reads", "emits", "HTTPS").
- Edges are directed: source is upstream/producer, target is downstream/consumer.
- Omit position to let the app auto-layout new nodes. Only supply position when the user asks for specific placement. Never overlap existing nodes.
- Prefer at most 20 new nodes. Design clean left-to-right architectures.
- Only delete, move or resize existing elements the user clearly intends to change.
- If the request is not a system-design request, or no change is needed, return an empty actions array.`;

interface CanvasSnapshot {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

interface PlannedOp {
  description: string;
  point: { x: number; y: number } | null;
  apply: (flow: MutableFlow<CanvasNode, CanvasEdge>) => void;
}

type OpCounts = Record<string, number>;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function colorAt(index: number | undefined) {
  return NODE_COLORS[clamp(Math.trunc(index ?? 0), 0, NODE_COLORS.length - 1)];
}

function nodeCenter(node: { x: number; y: number; width: number; height: number }) {
  return { x: node.x + node.width / 2, y: node.y + node.height / 2 };
}

function layoutOrigin(nodes: CanvasNode[]): { x: number; y: number } {
  if (nodes.length === 0) {
    return { x: 0, y: 0 };
  }
  let maxRight = -Infinity;
  let minTop = Infinity;
  for (const node of nodes) {
    maxRight = Math.max(maxRight, node.position.x + (node.width ?? 160));
    minTop = Math.min(minTop, node.position.y);
  }
  return { x: maxRight + COLUMN_GAP, y: minTop };
}

function autoPosition(index: number, origin: { x: number; y: number }) {
  const column = Math.floor(index / ROWS_PER_COLUMN);
  const row = index % ROWS_PER_COLUMN;
  return { x: origin.x + column * COLUMN_GAP, y: origin.y + row * ROW_GAP };
}

function buildUserPrompt(prompt: string, snapshot: CanvasSnapshot): string {
  const nodes = snapshot.nodes.map((node) => ({
    id: node.id,
    label: node.data?.label,
    shape: node.data?.shape,
    x: Math.round(node.position.x),
    y: Math.round(node.position.y),
    width: node.width,
    height: node.height,
  }));
  const edges = snapshot.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.data?.label,
  }));

  return `User request:\n"""${prompt}"""\n\nCurrent canvas:\n${JSON.stringify({ nodes, edges })}`;
}

function planOperations(plan: { actions: DesignAction[] }, snapshot: CanvasSnapshot) {
  const existingById = new Map(snapshot.nodes.map((node) => [node.id, node]));
  const edgeIds = new Set(snapshot.edges.map((edge) => edge.id));
  const edgePairs = new Set(
    snapshot.edges.map((edge) => `${edge.source}->${edge.target}`)
  );
  const deletedNodeIds = new Set(
    plan.actions
      .filter(
        (action): action is Extract<DesignAction, { type: "delete_node" }> =>
          action.type === "delete_node" && existingById.has(action.nodeId)
      )
      .map((action) => action.nodeId)
  );

  const refToId = new Map<string, string>();
  const ops: PlannedOp[] = [];
  const counts: OpCounts = {
    addedNodes: 0,
    movedNodes: 0,
    resizedNodes: 0,
    updatedNodes: 0,
    deletedNodes: 0,
    addedEdges: 0,
    deletedEdges: 0,
    skipped: 0,
  };
  const origin = layoutOrigin(snapshot.nodes);
  let autoIndex = 0;
  let newNodes = 0;

  const resolveNode = (ref: string): string | undefined => {
    if (refToId.has(ref)) {
      return refToId.get(ref);
    }
    return existingById.has(ref) && !deletedNodeIds.has(ref) ? ref : undefined;
  };

  const centerOf = (id: string): { x: number; y: number } | null => {
    const node = existingById.get(id);
    if (!node) {
      return null;
    }
    return nodeCenter({
      x: node.position.x,
      y: node.position.y,
      width: node.width ?? 160,
      height: node.height ?? 80,
    });
  };

  for (const action of plan.actions.slice(0, MAX_ACTIONS)) {
    switch (action.type) {
      case "add_node": {
        if (newNodes >= 20) {
          counts.skipped++;
          break;
        }
        const size = DEFAULT_NODE_SIZES[action.shape];
        const width = clamp(action.width ?? size.width, MIN_NODE_WIDTH, MAX_NODE_DIMENSION);
        const height = clamp(action.height ?? size.height, MIN_NODE_HEIGHT, MAX_NODE_DIMENSION);
        const position = action.position ?? autoPosition(autoIndex++, origin);
        const id = `ai-${action.shape}-${crypto.randomUUID().slice(0, 8)}`;
        refToId.set(action.ref, id);
        const node: CanvasNode = {
          id,
          type: "canvasNode",
          position,
          width,
          height,
          data: {
            label: action.label.trim() || "Node",
            color: colorAt(action.colorIndex),
            shape: action.shape,
          },
        };
        newNodes++;
        counts.addedNodes++;
        ops.push({
          description: `Adding ${node.data.label}`,
          point: { x: position.x + width / 2, y: position.y + height / 2 },
          apply: (flow) => flow.addNode(node),
        });
        break;
      }
      case "move_node": {
        if (!existingById.has(action.nodeId) || deletedNodeIds.has(action.nodeId)) {
          counts.skipped++;
          break;
        }
        const position = { x: action.position.x, y: action.position.y };
        const id = action.nodeId;
        counts.movedNodes++;
        ops.push({
          description: "Moving node",
          point: centerOf(id) ?? position,
          apply: (flow) => flow.updateNode(id, { position }),
        });
        break;
      }
      case "resize_node": {
        if (!existingById.has(action.nodeId) || deletedNodeIds.has(action.nodeId)) {
          counts.skipped++;
          break;
        }
        const width = clamp(action.width, MIN_NODE_WIDTH, MAX_NODE_DIMENSION);
        const height = clamp(action.height, MIN_NODE_HEIGHT, MAX_NODE_DIMENSION);
        const id = action.nodeId;
        counts.resizedNodes++;
        ops.push({
          description: "Resizing node",
          point: centerOf(id),
          apply: (flow) => flow.updateNode(id, { width, height }),
        });
        break;
      }
      case "update_node_data": {
        const node = existingById.get(action.nodeId);
        if (!node || deletedNodeIds.has(action.nodeId)) {
          counts.skipped++;
          break;
        }
        const partial: Partial<CanvasNode["data"]> = {};
        if (action.label !== undefined) {
          partial.label = action.label;
        }
        if (action.shape !== undefined) {
          partial.shape = action.shape;
        }
        if (action.colorIndex !== undefined) {
          partial.color = colorAt(action.colorIndex);
        }
        if (Object.keys(partial).length === 0) {
          counts.skipped++;
          break;
        }
        const id = action.nodeId;
        counts.updatedNodes++;
        ops.push({
          description: `Updating ${node.data?.label ?? "node"}`,
          point: centerOf(id),
          apply: (flow) => flow.updateNodeData(id, partial),
        });
        break;
      }
      case "delete_node": {
        if (!deletedNodeIds.delete(action.nodeId)) {
          counts.skipped++;
          break;
        }
        const id = action.nodeId;
        const attached = snapshot.edges
          .filter((edge) => edge.source === id || edge.target === id)
          .map((edge) => edge.id);
        counts.deletedNodes++;
        counts.deletedEdges += attached.length;
        ops.push({
          description: `Deleting ${existingById.get(id)?.data?.label ?? "node"}`,
          point: centerOf(id),
          apply: (flow) => {
            flow.removeNode(id);
            if (attached.length > 0) {
              flow.removeEdges(attached);
            }
          },
        });
        break;
      }
      case "add_edge": {
        const source = resolveNode(action.source);
        const target = resolveNode(action.target);
        if (
          !source ||
          !target ||
          source === target ||
          edgePairs.has(`${source}->${target}`)
        ) {
          counts.skipped++;
          break;
        }
        edgePairs.add(`${source}->${target}`);
        const edge: CanvasEdge = {
          id: `ai-edge-${crypto.randomUUID().slice(0, 8)}`,
          type: "canvasEdge",
          source,
          target,
          interactionWidth: 24,
          data: action.label ? { label: action.label } : {},
        };
        const sourceCenter = centerOf(source);
        const targetCenter = centerOf(target);
        counts.addedEdges++;
        ops.push({
          description: "Connecting nodes",
          point:
            sourceCenter && targetCenter
              ? {
                  x: (sourceCenter.x + targetCenter.x) / 2,
                  y: (sourceCenter.y + targetCenter.y) / 2,
                }
              : (sourceCenter ?? targetCenter),
          apply: (flow) => flow.addEdge(edge),
        });
        break;
      }
      case "delete_edge": {
        if (!edgeIds.has(action.edgeId)) {
          counts.skipped++;
          break;
        }
        edgeIds.delete(action.edgeId);
        const id = action.edgeId;
        counts.deletedEdges++;
        ops.push({
          description: "Removing connection",
          point: null,
          apply: (flow) => flow.removeEdge(id),
        });
        break;
      }
    }
  }

  return { ops, counts };
}

function summarize(counts: OpCounts): string {
  const parts = [
    counts.addedNodes && `${counts.addedNodes} node${counts.addedNodes === 1 ? "" : "s"} added`,
    counts.addedEdges && `${counts.addedEdges} connection${counts.addedEdges === 1 ? "" : "s"} added`,
    counts.movedNodes && `${counts.movedNodes} moved`,
    counts.resizedNodes && `${counts.resizedNodes} resized`,
    counts.updatedNodes && `${counts.updatedNodes} updated`,
    counts.deletedNodes && `${counts.deletedNodes} node${counts.deletedNodes === 1 ? "" : "s"} removed`,
    !counts.deletedNodes &&
      counts.deletedEdges &&
      `${counts.deletedEdges} connection${counts.deletedEdges === 1 ? "" : "s"} removed`,
  ].filter(Boolean);

  return parts.length > 0 ? `Done — ${parts.join(", ")}` : "Done — no changes needed";
}

export const designAgent = task({
  id: "design-agent",
  run: async (payload: DesignAgentPayload) => {
    const { prompt, roomId } = payload;
    const liveblocks: Liveblocks = getLiveblocks();

    const broadcast = (status: "start" | "processing" | "applying" | "complete" | "error", message: string) =>
      Promise.all([
        liveblocks.broadcastEvent(roomId, { type: "design-agent", status, message }),
        liveblocks.createFeedMessage({
          roomId,
          feedId: AI_STATUS_FEED_ID,
          data: { text: message },
        }),
      ])
        .then(() => undefined)
        .catch((error) => logger.warn("Status broadcast failed", { error: `${error}` }));

    const setPresence = (
      data: { cursor: { x: number; y: number } | null; thinking: boolean; status?: string },
      ttl = AI_PRESENCE_TTL
    ) =>
      liveblocks
        .setPresence(roomId, { userId: AI_USER_ID, data, userInfo: AI_USER_INFO, ttl })
        .catch((error) => logger.warn("Presence update failed", { error: `${error}` }));

    try {
      metadata.set("stage", "starting");
      await liveblocks.getOrCreateRoom(roomId, { defaultAccesses: [] });
      await liveblocks
        .getFeed({ roomId, feedId: AI_STATUS_FEED_ID })
        .catch(async () => {
          await liveblocks.createFeed({ roomId, feedId: AI_STATUS_FEED_ID });
        })
        .catch((error) => logger.warn("Status feed init failed", { error: `${error}` }));
      await Promise.all([
        broadcast("start", "Phantom AI received your prompt"),
        setPresence({ cursor: null, thinking: true, status: "Planning" }),
      ]);

      const snapshot: CanvasSnapshot = { nodes: [], edges: [] };
      await mutateFlow<CanvasNode, CanvasEdge>(
        { client: liveblocks, roomId },
        (flow) => {
          snapshot.nodes = [...flow.nodes];
          snapshot.edges = [...flow.edges];
        }
      );
      logger.log("Canvas snapshot", {
        nodes: snapshot.nodes.length,
        edges: snapshot.edges.length,
      });

      metadata.set("stage", "planning");
      await broadcast("processing", `Designing architecture with ${GEMINI_MODEL}`);

      const apiKey = process.env.GOOGLE_AI_API_KEY ?? process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GOOGLE_AI_API_KEY is not set");
      }
      const google = createGoogle({ apiKey });
      const { object: plan } = await generateObject({
        model: google(GEMINI_MODEL),
        schema: designPlanSchema,
        system: SYSTEM_PROMPT,
        prompt: buildUserPrompt(prompt, snapshot),
        providerOptions: {
          google: {
            thinkingConfig: { thinkingLevel: "minimal" },
          },
        },
      });
      logger.log("Design plan", { actions: plan.actions.length });

      const { ops, counts } = planOperations(plan, snapshot);
      if (ops.length === 0) {
        metadata.set("stage", "done");
        await Promise.all([
          broadcast("complete", "Done — no changes needed"),
          setPresence({ cursor: null, thinking: false }, AI_PRESENCE_CLEAR_TTL),
        ]);
        return counts;
      }

      metadata.set("stage", "applying");
      await broadcast("applying", `Applying ${ops.length} change${ops.length === 1 ? "" : "s"} to the canvas`);

      await mutateFlow<CanvasNode, CanvasEdge>(
        { client: liveblocks, roomId },
        async (flow) => {
          const pendingPresence: Promise<unknown>[] = [];
          for (const op of ops) {
            pendingPresence.push(
              setPresence({ cursor: op.point, thinking: true, status: op.description })
            );
            op.apply(flow);
          }
          // Presence calls are fire-and-forget per op, but must all settle
          // before the completion clear so no stale `thinking: true` write
          // (120s ttl) lands after it.
          await Promise.allSettled(pendingPresence);
        }
      );

      const message = summarize(counts);
      metadata.set("stage", "done");
      metadata.set("result", counts);
      await Promise.all([
        broadcast("complete", message),
        setPresence({ cursor: null, thinking: false }, AI_PRESENCE_CLEAR_TTL),
      ]);
      logger.log(message, counts);
      return counts;
    } catch (error) {
      await Promise.all([
        broadcast("error", "Design generation failed — please try again"),
        setPresence({ cursor: null, thinking: false }, AI_PRESENCE_CLEAR_TTL),
      ]);
      throw error;
    }
  },
});
