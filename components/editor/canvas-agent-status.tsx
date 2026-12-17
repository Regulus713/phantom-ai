"use client"

import * as React from "react"
import { useEventListener } from "@liveblocks/react"
import { Bot, CircleAlert, CircleCheck, Loader2 } from "lucide-react"
import { Panel } from "@xyflow/react"

type AgentStatus = "start" | "processing" | "applying" | "complete" | "error"

const HIDE_AFTER_MS = 6000

function CanvasAgentStatus() {
  const [current, setCurrent] = React.useState<{
    status: AgentStatus
    message: string
  } | null>(null)
  const hideTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  useEventListener(({ event }) => {
    if (event.type !== "design-agent") {
      return
    }
    if (hideTimer.current) {
      clearTimeout(hideTimer.current)
      hideTimer.current = null
    }
    setCurrent({ status: event.status, message: event.message })
    if (event.status === "complete" || event.status === "error") {
      hideTimer.current = setTimeout(() => setCurrent(null), HIDE_AFTER_MS)
    }
  })

  React.useEffect(
    () => () => {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current)
      }
    },
    []
  )

  if (!current) {
    return null
  }

  const working =
    current.status === "start" ||
    current.status === "processing" ||
    current.status === "applying"

  return (
    <Panel position="top-left">
      <div className="nodrag nopan nowheel flex items-center gap-2 rounded-full border border-surface-border bg-elevated/95 px-3 py-1.5 text-xs shadow-lg backdrop-blur">
        <Bot className="size-3.5 shrink-0 text-accent-ai-text" />
        <span className="max-w-64 truncate text-copy-primary">
          {current.message}
        </span>
        {working ? (
          <Loader2 className="size-3.5 shrink-0 animate-spin text-accent-ai-text" />
        ) : current.status === "complete" ? (
          <CircleCheck className="size-3.5 shrink-0 text-accent-ai-text" />
        ) : (
          <CircleAlert className="size-3.5 shrink-0 text-error" />
        )}
      </div>
    </Panel>
  )
}

export { CanvasAgentStatus }
