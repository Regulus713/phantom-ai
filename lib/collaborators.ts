import { clerkClient } from "@clerk/nextjs/server";

import type { Project, ProjectCollaborator } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export interface MemberView {
  id: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
  role: "owner" | "collaborator";
}

async function getOwnerView(
  userId: string,
): Promise<Pick<MemberView, "email" | "name" | "imageUrl">> {
  try {
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);
    return {
      email: user.primaryEmailAddress?.emailAddress ?? "",
      name: user.fullName ?? user.username,
      imageUrl: user.imageUrl || null,
    };
  } catch {
    return { email: "", name: null, imageUrl: null };
  }
}

export async function enrichCollaborators(
  rows: ProjectCollaborator[],
): Promise<MemberView[]> {
  const byEmail = new Map<
    string,
    { name: string | null; imageUrl: string | null }
  >();

  if (rows.length > 0) {
    try {
      const clerk = await clerkClient();
      const { data: users } = await clerk.users.getUserList({
        emailAddress: rows.map((row) => row.email),
      });
      for (const user of users) {
        const entry = {
          name: user.fullName ?? user.username,
          imageUrl: user.imageUrl || null,
        };
        for (const address of user.emailAddresses) {
          byEmail.set(address.emailAddress.toLowerCase(), entry);
        }
      }
    } catch {
      // Enrichment is best-effort — fall back to email-only rows.
    }
  }

  return rows.map((row) => {
    const clerkUser = byEmail.get(row.email.toLowerCase());
    return {
      id: row.id,
      email: row.email,
      name: clerkUser?.name ?? null,
      imageUrl: clerkUser?.imageUrl ?? null,
      role: "collaborator",
    };
  });
}

export async function listProjectMembers(
  project: Project,
): Promise<MemberView[]> {
  const rows = await prisma.projectCollaborator.findMany({
    where: { projectId: project.id },
    orderBy: { createdAt: "asc" },
  });

  const [owner, collaborators] = await Promise.all([
    getOwnerView(project.ownerId),
    enrichCollaborators(rows),
  ]);

  return [
    { id: project.ownerId, role: "owner", ...owner },
    ...collaborators,
  ];
}
