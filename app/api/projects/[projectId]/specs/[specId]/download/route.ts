import { get, type GetBlobResult } from "@vercel/blob";

import { prisma } from "@/lib/prisma";
import { getCurrentIdentity, hasProjectAccess } from "@/lib/project-access";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/projects/[projectId]/specs/[specId]/download">
) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId, specId } = await ctx.params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });
  if (!project) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await hasProjectAccess(project, identity))) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const spec = await prisma.projectSpec.findUnique({
    where: { id: specId },
  });
  if (!spec || spec.projectId !== projectId || !spec.filePath) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  let result: GetBlobResult | null;
  try {
    result = await get(spec.filePath, { access: "private" });
  } catch {
    return Response.json(
      { error: "Failed to load spec" },
      { status: 502 }
    );
  }
  if (!result) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (result.statusCode !== 200) {
    return Response.json(
      { error: "Failed to load spec" },
      { status: 502 }
    );
  }

  return new Response(result.stream, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="spec-${spec.id}.md"`,
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
}
