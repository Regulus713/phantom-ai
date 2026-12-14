"use client"

import { Sparkles, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AiSidebarProps {
  isOpen: boolean
  onClose: () => void
}

function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
  return (
    <aside
      className={cn(
        "fixed top-16 right-4 bottom-4 z-40 flex w-80 flex-col overflow-hidden rounded-xl border border-surface-border bg-surface transition-transform duration-150 ease-out",
        isOpen ? "translate-x-0" : "translate-x-[calc(100%+1.25rem)]"
      )}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-copy-primary">
          <Sparkles className="size-4 text-accent-ai-text" />
          AI Assistant
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close AI panel"
        >
          <X className="size-4" />
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center px-6 pb-4 text-center">
        <p className="text-xs text-copy-muted">
          Ask the AI to generate or refine this system design. Chat is coming
          soon.
        </p>
      </div>
    </aside>
  )
}

export { AiSidebar }
