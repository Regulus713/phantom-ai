import { prisma } from "@/lib/prisma";
import { getCurrentIdentity, hasProjectAccess } from "@/lib/project-access";
import type { ProjectSpecSummary } from "@/types/specs";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/projects/[projectId]/specs">
) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await ctx.params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });
  if (!project) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await hasProjectAccess(project, identity))) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await prisma.projectSpec.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    select: { id: true, createdAt: true },
  });
  const specs: ProjectSpecSummary[] = rows.map((spec) => ({
    id: spec.id,
    filename: `spec-${spec.id}.md`,
    createdAt: spec.createdAt.toISOString(),
  }));

  return Response.json(
    { specs },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
