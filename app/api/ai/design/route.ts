import { auth as triggerAuth, tasks } from "@trigger.dev/sdk";

import { prisma } from "@/lib/prisma";
import { getAccessibleProject, getCurrentIdentity } from "@/lib/project-access";
import type { designAgent } from "@/trigger/design-agent";

export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    prompt?: unknown;
    roomId?: unknown;
    projectId?: unknown;
  } | null;
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  const roomId = typeof body?.roomId === "string" ? body.roomId : "";
  const projectId =
    typeof body?.projectId === "string" && body.projectId
      ? body.projectId
      : roomId;
  if (!prompt || !roomId || !projectId) {
    return Response.json(
      { error: "prompt and roomId are required" },
      { status: 400 }
    );
  }

  const project = await getAccessibleProject(projectId, identity);
  if (!project) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const handle = await tasks.trigger<typeof designAgent>("design-agent", {
    prompt,
    roomId,
  });

  await prisma.taskRun.create({
    data: { runId: handle.id, projectId, userId: identity.userId },
  });

  const publicToken = await triggerAuth.createPublicToken({
    scopes: { read: { runs: [handle.id] } },
  });

  return Response.json(
    { runId: handle.id, publicToken },
    { status: 201 }
  );
}
