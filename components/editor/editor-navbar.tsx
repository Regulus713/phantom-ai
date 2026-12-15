"use client"

import { UserButton } from "@clerk/nextjs"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface EditorNavbarProps {
  sidebarOpen: boolean
  onToggleSidebar: () => void
  center?: React.ReactNode
  right?: React.ReactNode
  showUserButton?: boolean
  className?: string
}

function EditorNavbar({
  sidebarOpen,
  onToggleSidebar,
  center,
  right,
  showUserButton = true,
  className,
}: EditorNavbarProps) {
  return (
    <header
      className={cn(
        "flex h-14 shrink-0 items-center border-b border-surface-border bg-surface px-3",
        className
      )}
    >
      <div className="flex flex-1 items-center justify-start gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {sidebarOpen ? (
            <PanelLeftClose className="size-5" />
          ) : (
            <PanelLeftOpen className="size-5" />
          )}
        </Button>
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-center px-2">
        {center}
      </div>
      <div className="flex flex-1 items-center justify-end gap-2">
        {right}
        {showUserButton && <UserButton />}
      </div>
    </header>
  )
}

export { EditorNavbar }
export type { EditorNavbarProps }
