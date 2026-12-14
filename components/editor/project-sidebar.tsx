"use client"

import * as React from "react"
import Link from "next/link"
import { Pencil, Plus, Trash2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import type { Project } from "@/generated/prisma/client"
import { useProjectActions } from "@/hooks/use-project-actions"
import { cn } from "@/lib/utils"

import { ProjectDialogs } from "./project-dialogs"

interface ProjectSidebarProps {
  isOpen: boolean
  onClose: () => void
  ownedProjects: Project[]
  sharedProjects: Project[]
  activeProjectId?: string | null
}

function SidebarEmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full items-center justify-center text-center">
      <p className="text-xs text-copy-muted">{children}</p>
    </div>
  )
}

interface ProjectItemProps {
  project: Project
  owned?: boolean
  isActive?: boolean
  onNavigate: () => void
  onRename: (project: Project) => void
  onDelete: (project: Project) => void
}

function ProjectItem({
  project,
  owned,
  isActive,
  onNavigate,
  onRename,
  onDelete,
}: ProjectItemProps) {
  return (
    <div
      className={cn(
        "group/item flex items-center gap-1 rounded-lg pr-1 hover:bg-subtle",
        isActive && "bg-subtle"
      )}
    >
      <Link
        href={`/editor/${project.id}`}
        aria-current={isActive ? "page" : undefined}
        onClick={onNavigate}
        className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pl-2"
      >
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            isActive ? "bg-brand" : "bg-transparent"
          )}
        />
        <span className="min-w-0 flex-1 truncate text-sm text-copy-primary">
          {project.name}
        </span>
      </Link>
      {owned && (
        <div className="flex items-center gap-0.5 md:opacity-0 md:transition-opacity md:group-hover/item:opacity-100">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Rename ${project.name}`}
            onClick={() => onRename(project)}
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Delete ${project.name}`}
            onClick={() => onDelete(project)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  )
}

function ProjectSidebar({
  isOpen,
  onClose,
  ownedProjects,
  sharedProjects,
  activeProjectId,
}: ProjectSidebarProps) {
  const dialogs = useProjectActions()

  const handleNavigate = () => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      onClose()
    }
  }

  const items = (projects: Project[], owned: boolean, empty: string) =>
    projects.length === 0 ? (
      <SidebarEmptyState>{empty}</SidebarEmptyState>
    ) : (
      <div className="flex flex-col gap-0.5">
        {projects.map((project) => (
          <ProjectItem
            key={project.id}
            project={project}
            owned={owned}
            isActive={project.id === activeProjectId}
            onNavigate={handleNavigate}
            onRename={dialogs.openRename}
            onDelete={dialogs.openDelete}
          />
        ))}
      </div>
    )

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/50 transition-opacity md:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed top-16 bottom-4 left-4 z-40 flex w-80 flex-col overflow-hidden rounded-xl border border-surface-border bg-surface transition-transform duration-150 ease-out",
          isOpen ? "translate-x-0" : "-translate-x-[calc(100%+1.25rem)]"
        )}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-sm font-semibold text-copy-primary">Projects</h2>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close projects panel"
          >
            <X className="size-4" />
          </Button>
        </div>
        <Tabs defaultValue="mine" className="flex min-h-0 flex-1 flex-col">
          <TabsList className="mx-4 w-auto">
            <TabsTrigger value="mine">My Projects</TabsTrigger>
            <TabsTrigger value="shared">Shared</TabsTrigger>
          </TabsList>
          <ScrollArea className="min-h-0 flex-1 px-2 pb-2">
            <TabsContent value="mine" className="mt-1">
              {items(ownedProjects, true, "You haven't created any projects yet.")}
            </TabsContent>
            <TabsContent value="shared" className="mt-1">
              {items(
                sharedProjects,
                false,
                "No projects shared with you yet.",
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>
        <div className="border-t border-surface-border p-4">
          <Button className="w-full" onClick={dialogs.openCreate}>
            <Plus className="size-5" />
            New Project
          </Button>
        </div>
      </aside>
      <ProjectDialogs dialogs={dialogs} />
    </>
  )
}

export { ProjectSidebar }
