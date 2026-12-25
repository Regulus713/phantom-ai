import { randomUUID } from "node:crypto";

import { generateText } from "ai";
import { createGoogle } from "@ai-sdk/google";
import { logger, metadata, schemaTask } from "@trigger.dev/sdk";
import { del, put } from "@vercel/blob";

import { prisma } from "@/lib/prisma";
import {
  generateSpecPayloadSchema,
  type GenerateSpecPayload,
} from "@/types/spec-generation";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const SYSTEM_PROMPT = `You are the Phantom AI specification writer, a senior technical architect. You convert a collaborative system-design canvas and the team's AI chat history into a comprehensive and practical technical specification.

Output rules:
- Return only Markdown. Do not wrap the response in code fences.
- Do not include commentary about the generation process.
- Ground every architectural statement in the supplied canvas and chat context.
- Project and room identifiers are internal provenance only; do not repeat them in the specification unless the user explicitly discusses them.
- When important implementation detail is missing, capture it in an Open Questions section instead of inventing certainty.
- Keep the document concise but implementation-useful.

Use this structure unless the context clearly requires a small adaptation:
# Technical Specification
## Overview
## Architecture
## Components
## Data Flow
## API Endpoints
## Tech Stack
## Integrations and External Dependencies
## Data Storage
## Security and Access Control
## Scalability and Reliability
## Observability and Operations
## Deployment Considerations
## Open Questions

For each component in the Components section, use a level-three heading with the component name, then bullets for responsibilities, inputs, outputs, dependencies, and notable operational concerns when known.`;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function buildUserPrompt(payload: GenerateSpecPayload): string {
  const labelsById = new Map(
    payload.nodes.map((node) => [node.id, node.data?.label ?? node.id])
  );
  const nodes = payload.nodes.map((node) => ({
    id: node.id,
    label: node.data?.label ?? "Unnamed node",
    shape: node.data?.shape ?? "unknown",
    position: {
      x: Math.round(node.position.x),
      y: Math.round(node.position.y),
    },
    width: node.width,
    height: node.height,
  }));
  const edges = payload.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    sourceLabel: labelsById.get(edge.source) ?? edge.source,
    target: edge.target,
    targetLabel: labelsById.get(edge.target) ?? edge.target,
    label: edge.data?.label,
  }));
  const chatHistory = payload.chatHistory.map((message) => ({
    sender: message.sender,
    role: message.role,
    content: message.content,
    timestamp: new Date(message.timestamp).toISOString(),
  }));

  return `Generate a Markdown technical specification for this architecture.

Project ID: ${payload.projectId}
Room ID: ${payload.roomId}

Canvas nodes:
${JSON.stringify(nodes, null, 2)}

Canvas edges:
${JSON.stringify(edges, null, 2)}

AI collaboration chat history:
${JSON.stringify(chatHistory, null, 2)}

Treat node shapes as architecture hints: pill = users/clients/actors, rectangle = services/apps, cylinder = databases/queues/stores, hexagon = external APIs/third-party systems, diamond = decision/branch points, circle = utilities/endpoints. Treat directed edges as upstream/producer to downstream/consumer relationships.`;
}

async function persistSpec(projectId: string, markdown: string) {
  const specId = randomUUID();
  const blob = await put(`specs/${projectId}/${specId}.md`, markdown, {
    access: "private",
    contentType: "text/markdown",
  });

  try {
    return await prisma.projectSpec.create({
      data: { id: specId, projectId, filePath: blob.url },
    });
  } catch (error) {
    await del(blob.url).catch((cleanupError) => {
      logger.warn("Failed to clean up orphaned spec blob", {
        specId,
        error: errorMessage(cleanupError),
      });
    });
    throw error;
  }
}

export const generateSpec = schemaTask({
  id: "generate-spec",
  schema: generateSpecPayloadSchema,
  run: async (payload) => {
    metadata.set("stage", "starting").set("status", "starting");

    try {
      logger.log("Spec generation started", {
        projectId: payload.projectId,
        roomId: payload.roomId,
        nodes: payload.nodes.length,
        edges: payload.edges.length,
        chatMessages: payload.chatHistory.length,
      });

      metadata.set("stage", "generating").set("status", "generating");
      const apiKey = process.env.GOOGLE_AI_API_KEY ?? process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GOOGLE_AI_API_KEY is not set");
      }

      const google = createGoogle({ apiKey });
      const { text } = await generateText({
        model: google(GEMINI_MODEL),
        system: SYSTEM_PROMPT,
        prompt: buildUserPrompt(payload),
        providerOptions: {
          google: {
            thinkingConfig: { thinkingLevel: "minimal" },
          },
        },
      });

      const markdown = text.trim();
      if (!markdown) {
        throw new Error("Gemini returned an empty specification");
      }

      metadata.set("stage", "persisting").set("status", "persisting");
      const spec = await persistSpec(payload.projectId, markdown);

      metadata.set("stage", "done").set("status", "complete");
      logger.log("Spec generation complete", {
        characters: markdown.length,
        projectId: payload.projectId,
        specId: spec.id,
      });
      return markdown;
    } catch (error) {
      metadata.set("stage", "error").set("status", "error");
      logger.error("Spec generation failed", { error: errorMessage(error) });
      throw error;
    }
  },
});
