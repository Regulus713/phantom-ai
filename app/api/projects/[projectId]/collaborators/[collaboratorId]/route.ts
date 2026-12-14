import { prisma } from "@/lib/prisma";
import { getCurrentIdentity } from "@/lib/project-access";

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/projects/[projectId]/collaborators/[collaboratorId]">
) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId, collaboratorId } = await ctx.params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });
  if (!project) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (project.ownerId !== identity.userId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const collaborator = await prisma.projectCollaborator.findFirst({
    where: { id: collaboratorId, projectId },
  });
  if (!collaborator) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.projectCollaborator.delete({
    where: { id: collaborator.id },
  });

  return new Response(null, { status: 204 });
}
