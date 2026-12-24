"use client";

import { useState } from "react";
import { useFeedMessages, useRoom } from "@liveblocks/react";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { z } from "zod";

import type { generateSpec } from "@/trigger/generate-spec";
import {
  specEdgeSchema,
  specNodeSchema,
  type SpecGenerationRequest,
} from "@/types/spec-generation";
import { AI_CHAT_FEED_ID, aiChatMessageSchema } from "@/types/tasks";

// Storage key used by `useLiveblocksFlow` (its default).
const FLOW_STORAGE_KEY = "flow";

const flowSnapshotSchema = z.object({
  nodes: z.record(z.string(), specNodeSchema),
  edges: z.record(z.string(), specEdgeSchema),
});
const runResponseSchema = z.object({ runId: z.string().min(1) });
const tokenResponseSchema = z.object({ token: z.string().min(1) });

const GENERATION_FAILED = "Spec generation failed — please try again.";

async function postJson<T>(
  url: string,
  body: unknown,
  schema: z.ZodType<T>
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data: unknown = await response.json().catch(() => null);
  const parsed = schema.safeParse(data);
  if (!response.ok || !parsed.success) {
    throw new Error(`Request to ${url} failed`);
  }
  return parsed.data;
}

export function useSpecGeneration(roomId: string, onGenerated: () => void) {
  const room = useRoom();
  const { messages: chatFeedMessages } = useFeedMessages(AI_CHAT_FEED_ID);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeRun, setActiveRun] = useState<{
    runId: string;
    token: string;
  } | null>(null);

  useRealtimeRun<typeof generateSpec>(activeRun?.runId, {
    accessToken: activeRun?.token,
    enabled: !!activeRun,
    skipColumns: ["payload", "output"],
    onComplete: (completedRun) => {
      setActiveRun(null);
      if (completedRun.isSuccess) {
        onGenerated();
      } else {
        setError(GENERATION_FAILED);
      }
    },
  });

  const generating = starting || !!activeRun;

  const generate = async () => {
    if (generating) {
      return;
    }
    setStarting(true);
    setError(null);
    try {
      const { root } = await room.getStorage();
      const flow = flowSnapshotSchema.parse(
        root.toJSON()[FLOW_STORAGE_KEY] ?? { nodes: {}, edges: {} }
      );
      const chatHistory = (chatFeedMessages ?? []).flatMap((message) => {
        const parsed = aiChatMessageSchema.safeParse(message.data);
        return parsed.success ? [parsed.data] : [];
      });
      const request: SpecGenerationRequest = {
        roomId,
        chatHistory,
        nodes: Object.values(flow.nodes),
        edges: Object.values(flow.edges),
      };

      const { runId } = await postJson(
        "/api/ai/spec",
        request,
        runResponseSchema
      );
      const { token } = await postJson(
        "/api/ai/spec/token",
        { runId },
        tokenResponseSchema
      );
      setActiveRun({ runId, token });
    } catch {
      setError(GENERATION_FAILED);
    } finally {
      setStarting(false);
    }
  };

  return { generate, generating, error };
}
