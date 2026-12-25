"use client"

import * as React from "react"
import { useSelectedLayoutSegment } from "next/navigation"
import { useAuth } from "@clerk/nextjs"
import {
  LayoutTemplate,
  PanelRightClose,
  PanelRightOpen,
  Share2,
} from "lucide-react"

import type { Project } from "@/generated/prisma/client"
import { Button } from "@/components/ui/button"

import { AiSidebar } from "./ai-sidebar"
import { EditorNavbar } from "./editor-navbar"
import { ProjectSidebar } from "./project-sidebar"
import { RoomShell } from "./room-shell"
import { SaveButton } from "./save-button"
import { ShareDialog } from "./share-dialog"
import { applyCanvasTemplate } from "./starter-templates"
import { StarterTemplatesModal } from "./starter-templates-modal"

interface EditorShellProps {
  children: React.ReactNode
  ownedProjects: Project[]
  sharedProjects: Project[]
}

function EditorShell({
  children,
  ownedProjects,
  sharedProjects,
}: EditorShellProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [aiOpen, setAiOpen] = React.useState(true)
  const [shareOpen, setShareOpen] = React.useState(false)
  const [templatesOpen, setTemplatesOpen] = React.useState(false)
  const segment = useSelectedLayoutSegment()
  const { userId } = useAuth()

  const activeProject = segment
    ? [...ownedProjects, ...sharedProjects].find(
        (project) => project.id === segment
      )
    : undefined
  const isOwner = !!userId && activeProject?.ownerId === userId

  return (
    <div className="flex h-dvh flex-col">
      <EditorNavbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
        showUserButton={!segment}
        center={
          activeProject ? (
            <span className="truncate text-sm font-medium text-copy-primary">
              {activeProject.name}
            </span>
          ) : undefined
        }
        right={
          activeProject ? (
            <>
              <SaveButton />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTemplatesOpen(true)}
              >
                <LayoutTemplate />
                Templates
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShareOpen(true)}
              >
                <Share2 />
                Share
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setAiOpen((open) => !open)}
                aria-label={aiOpen ? "Close AI sidebar" : "Open AI sidebar"}
              >
                {aiOpen ? (
                  <PanelRightClose className="size-5" />
                ) : (
                  <PanelRightOpen className="size-5" />
                )}
              </Button>
            </>
          ) : undefined
        }
      />
      {activeProject ? (
        <RoomShell roomId={activeProject.id}>
          <main className="relative min-h-0 flex-1">{children}</main>
          <AiSidebar
            isOpen={aiOpen}
            onClose={() => setAiOpen(false)}
            roomId={activeProject.id}
          />
        </RoomShell>
      ) : (
        <main className="relative min-h-0 flex-1">{children}</main>
      )}
      <ProjectSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        ownedProjects={ownedProjects}
        sharedProjects={sharedProjects}
        activeProjectId={segment}
      />
      {activeProject && (
        <StarterTemplatesModal
          open={templatesOpen}
          onOpenChange={setTemplatesOpen}
          onImport={applyCanvasTemplate}
        />
      )}
      {activeProject && (
        <ShareDialog
          open={shareOpen}
          onOpenChange={setShareOpen}
          project={activeProject}
          isOwner={isOwner}
        />
      )}
    </div>
  )
}

export { EditorShell }
