import { currentUser } from "@clerk/nextjs/server";

import { getLiveblocks, getUserColor } from "@/lib/liveblocks";
import { getAccessibleProject, getCurrentIdentity } from "@/lib/project-access";

export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    room?: unknown;
  } | null;
  const roomId = typeof body?.room === "string" ? body.room : "";
  if (!roomId) {
    return Response.json({ error: "Room is required" }, { status: 400 });
  }

  const project = await getAccessibleProject(roomId, identity);
  if (!project) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const client = getLiveblocks();
  await client.getOrCreateRoom(roomId, { defaultAccesses: [] });

  const user = await currentUser();
  const session = client.prepareSession(identity.userId, {
    userInfo: {
      name: user?.fullName ?? user?.username ?? identity.email,
      avatar: user?.imageUrl ?? "",
      color: getUserColor(identity.userId),
    },
  });
  session.allow(roomId, ["*:write"]);
  const { status, body: authBody } = await session.authorize();

  return new Response(authBody, { status });
}
