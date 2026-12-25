import { tasks } from "@trigger.dev/sdk";

import { prisma } from "@/lib/prisma";
import { getAccessibleProject, getCurrentIdentity } from "@/lib/project-access";
import { specGenerationRequestSchema } from "@/types/spec-generation";
import type { generateSpec } from "@/trigger/generate-spec";

export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = specGenerationRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "roomId, chatHistory, nodes, and edges are required" },
      { status: 400 }
    );
  }

  const { roomId, chatHistory, nodes, edges } = parsed.data;
  const project = await getAccessibleProject(roomId, identity);
  if (!project) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const handle = await tasks.trigger<typeof generateSpec>("generate-spec", {
    projectId: project.id,
    roomId,
    chatHistory,
    nodes,
    edges,
  });

  await prisma.taskRun.create({
    data: { runId: handle.id, projectId: project.id, userId: identity.userId },
  });

  return Response.json({ runId: handle.id }, { status: 201 });
}
