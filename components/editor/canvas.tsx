"use client"

import * as React from "react"
import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
} from "@liveblocks/react"
import { LoaderCircle, WifiOff } from "lucide-react"

import { Button } from "@/components/ui/button"

import { CanvasFlow } from "./canvas-flow"

function CanvasLoading() {
  return (
    <div className="flex h-full items-center justify-center gap-2">
      <LoaderCircle className="size-4 animate-spin text-copy-muted" />
      <p className="text-sm text-copy-muted">Connecting to canvas…</p>
    </div>
  )
}

function CanvasError() {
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

class CanvasErrorBoundary extends React.Component<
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
    return this.state.hasError ? <CanvasError /> : this.props.children
  }
}

interface CanvasProps {
  roomId: string
  canvasUrl: string | null
}

function Canvas({ roomId, canvasUrl }: CanvasProps) {
  return (
    <CanvasErrorBoundary>
      <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
        <RoomProvider
          id={roomId}
          initialPresence={{ cursor: null, thinking: false }}
        >
          <ClientSideSuspense fallback={<CanvasLoading />}>
            {() => (
              <CanvasFlow roomId={roomId} canvasUrl={canvasUrl} />
            )}
          </ClientSideSuspense>
        </RoomProvider>
      </LiveblocksProvider>
    </CanvasErrorBoundary>
  )
}

export { Canvas }
