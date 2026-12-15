import { redirect } from "next/navigation";

import { AccessDenied } from "@/components/editor/access-denied";
import { Canvas } from "@/components/editor/canvas";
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
    <Canvas roomId={project.id} canvasUrl={project.canvasJsonPath} />
  );
}
