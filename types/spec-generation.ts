import { z } from "zod";

import { NODE_SHAPES } from "@/types/canvas";
import { aiChatMessageSchema } from "@/types/tasks";

const positionSchema = z.object({
  x: z.number(),
  y: z.number(),
});

const nodeColorSchema = z.object({
  fill: z.string(),
  text: z.string(),
});

export const specNodeSchema = z.object({
  id: z.string().min(1),
  type: z.string().optional(),
  position: positionSchema,
  width: z.number().optional(),
  height: z.number().optional(),
  data: z
    .object({
      label: z.string().optional(),
      shape: z.enum(NODE_SHAPES).optional(),
      color: nodeColorSchema.optional(),
    })
    .optional(),
});

export const specEdgeSchema = z.object({
  id: z.string().min(1),
  type: z.string().optional(),
  source: z.string().min(1),
  target: z.string().min(1),
  data: z
    .object({
      label: z.string().optional(),
    })
    .optional(),
});

export const specGenerationRequestSchema = z.object({
  roomId: z.string().trim().min(1),
  chatHistory: z.array(aiChatMessageSchema),
  nodes: z.array(specNodeSchema),
  edges: z.array(specEdgeSchema),
});

export const generateSpecPayloadSchema = specGenerationRequestSchema.extend({
  projectId: z.string().trim().min(1),
});

export type SpecGenerationRequest = z.infer<typeof specGenerationRequestSchema>;
export type GenerateSpecPayload = z.infer<typeof generateSpecPayloadSchema>;
