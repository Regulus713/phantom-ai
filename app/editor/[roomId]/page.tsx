import { redirect } from "next/navigation";

import { AccessDenied } from "@/components/editor/access-denied";
import {
  getAccessibleProject,
  getCurrentIdentity,
} from "@/lib/project-access";

export const instant = false;

export default async function EditorRoomPage({
  params,
}: PageProps<"/editor/[roomId]">) {
  const { roomId } = await params;

  const identity = await getCurrentIdentity();
  if (!identity) {
    redirect("/sign-in");
  }

  const project = await getAccessibleProject(roomId, identity);
  if (!project) {
    return <AccessDenied />;
  }

  return (
    <div className="flex h-full items-center justify-center bg-base">
      <div className="flex max-w-sm flex-col items-center gap-2 px-6 text-center">
        <h1 className="text-xl font-semibold text-copy-primary">
          {project.name}
        </h1>
        <p className="text-sm text-copy-muted">
          The shared canvas will live here. Canvas editing is coming soon.
        </p>
      </div>
    </div>
  );
}
