"use client"

import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useProjectActions } from "@/hooks/use-project-actions"

import { ProjectDialogs } from "./project-dialogs"

function EditorHome() {
  const dialogs = useProjectActions()

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-xl font-semibold text-copy-primary">
        Create a project or open an existing one
      </h1>
      <p className="max-w-sm text-sm text-copy-muted">
        Start a new architecture workspace, or choose a project from the
        sidebar.
      </p>
      <Button onClick={dialogs.openCreate}>
        <Plus className="size-5" />
        New Project
      </Button>
      <ProjectDialogs dialogs={dialogs} />
    </div>
  )
}

export { EditorHome }
