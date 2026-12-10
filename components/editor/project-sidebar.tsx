"use client"

import { FolderOpen, Plus, Share2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

interface ProjectSidebarProps {
  isOpen: boolean
  onClose: () => void
  className?: string
}

function SidebarEmptyState({
  icon: Icon,
  message,
}: {
  icon: React.ComponentType<{ className?: string }>
  message: string
}) {
  return (
    <div className="flex h-full min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-surface-border">
      <Icon className="size-8 text-copy-faint" />
      <p className="text-sm text-copy-muted">{message}</p>
    </div>
  )
}

function ProjectSidebar({ isOpen, onClose, className }: ProjectSidebarProps) {
  return (
    <aside
      aria-hidden={!isOpen}
      className={cn(
        "fixed bottom-4 left-4 top-16 z-40 flex w-80 flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface/90 shadow-2xl backdrop-blur-md transition-[transform,visibility] duration-200 ease-out",
        isOpen
          ? "visible translate-x-0"
          : "invisible -translate-x-[calc(100%+1rem)]",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
        <h2 className="text-sm font-medium text-copy-primary">Projects</h2>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X className="size-4" />
        </Button>
      </div>

      <Tabs defaultValue="my-projects" className="min-h-0 flex-1 gap-3 p-4">
        <TabsList className="w-full">
          <TabsTrigger value="my-projects" className="flex-1">
            My Projects
          </TabsTrigger>
          <TabsTrigger value="shared" className="flex-1">
            Shared
          </TabsTrigger>
        </TabsList>
        <TabsContent value="my-projects" className="flex-1">
          <SidebarEmptyState
            icon={FolderOpen}
            message="No projects yet"
          />
        </TabsContent>
        <TabsContent value="shared" className="flex-1">
          <SidebarEmptyState
            icon={Share2}
            message="Nothing shared with you"
          />
        </TabsContent>
      </Tabs>

      <div className="border-t border-surface-border p-4">
        <Button className="w-full">
          <Plus className="size-5" />
          New Project
        </Button>
      </div>
    </aside>
  )
}

export { ProjectSidebar }
export type { ProjectSidebarProps }
