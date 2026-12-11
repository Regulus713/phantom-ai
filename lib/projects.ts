import { prisma } from "@/lib/prisma";

export function listOwnedProjects(ownerId: string) {
  return prisma.project.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
  });
}

export async function listSharedProjects(email: string) {
  const memberships = await prisma.projectCollaborator.findMany({
    where: { email },
    orderBy: { createdAt: "desc" },
    include: { project: true },
  });

  return memberships.map((membership) => membership.project);
}
