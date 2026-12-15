import { get, put } from "@vercel/blob";

import { prisma } from "@/lib/prisma";
import {
  getAccessibleProject,
  getCurrentIdentity,
} from "@/lib/project-access";

export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/projects/[projectId]/canvas">
) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await ctx.params;
  const body = (await request.json().catch(() => null)) as {
    nodes?: unknown;
    edges?: unknown;
  } | null;
  if (!body || !Array.isArray(body.nodes) || !Array.isArray(body.edges)) {
    return Response.json(
      { error: "Invalid canvas payload" },
      { status: 400 }
    );
  }

  const project = await getAccessibleProject(projectId, identity);
  if (!project) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const canvas = { nodes: body.nodes, edges: body.edges };
  const blob = await put(
    `canvas/${projectId}.json`,
    JSON.stringify(canvas),
    {
      access: "private",
      allowOverwrite: true,
      contentType: "application/json",
    }
  );
  await prisma.project.update({
    where: { id: projectId },
    data: { canvasJsonPath: blob.url },
  });

  return Response.json({ canvasJsonPath: blob.url });
}

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/projects/[projectId]/canvas">
) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await ctx.params;
  const project = await getAccessibleProject(projectId, identity);
  if (!project) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (!project.canvasJsonPath) {
    return Response.json({ canvas: null });
  }

  const result = await get(project.canvasJsonPath, {
    access: "private",
  });
  if (!result || result.statusCode !== 200) {
    return Response.json(
      { error: "Failed to load canvas" },
      { status: 502 }
    );
  }
  const canvas = await new Response(result.stream).json();

  return Response.json({ canvas });
}
