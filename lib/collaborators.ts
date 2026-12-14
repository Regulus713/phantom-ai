import { clerkClient } from "@clerk/nextjs/server";

import type { ProjectCollaborator } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export interface CollaboratorView {
  id: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
}

export async function enrichCollaborators(
  rows: ProjectCollaborator[],
): Promise<CollaboratorView[]> {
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
          imageUrl: user.imageUrl ?? null,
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
    };
  });
}

export async function listCollaborators(
  projectId: string,
): Promise<CollaboratorView[]> {
  const rows = await prisma.projectCollaborator.findMany({
    where: { projectId },
    orderBy: { createdAt: "asc" },
  });

  return enrichCollaborators(rows);
}
