"use client"

import * as React from "react"
import { LiveblocksProvider, RoomProvider } from "@liveblocks/react"
import { WifiOff } from "lucide-react"

import { Button } from "@/components/ui/button"

function RoomError() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <WifiOff className="size-8 text-copy-muted" />
      <p className="max-w-sm text-sm text-copy-muted">
        Couldn&apos;t connect to the collaboration server.
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={() => window.location.reload()}
      >
        Reload
      </Button>
    </div>
  )
}

class RoomErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? <RoomError /> : this.props.children
  }
}

interface RoomShellProps {
  roomId: string
  children: React.ReactNode
}

function RoomShell({ roomId, children }: RoomShellProps) {
  return (
    <RoomErrorBoundary>
      <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
        <RoomProvider
          id={roomId}
          initialPresence={{ cursor: null, thinking: false }}
        >
          {children}
        </RoomProvider>
      </LiveblocksProvider>
    </RoomErrorBoundary>
  )
}

export { RoomShell }
