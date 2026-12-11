import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import { listOwnedProjects } from "@/lib/projects";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await listOwnedProjects(userId);

  return Response.json({ projects });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    name?: unknown;
  } | null;
  const name =
    typeof body?.name === "string" && body.name.trim()
      ? body.name.trim()
      : "Untitled Project";
  const id = typeof body?.id === "string" && body.id ? body.id : undefined;

  const project = await prisma.project.create({
    data: { id, ownerId: userId, name },
  });

  return Response.json({ project }, { status: 201 });
}
