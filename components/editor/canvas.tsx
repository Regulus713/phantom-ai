"use client"

import * as React from "react"
import { ClientSideSuspense } from "@liveblocks/react"
import { LoaderCircle } from "lucide-react"

import { CanvasFlow } from "./canvas-flow"

function CanvasLoading() {
  return (
    <div className="flex h-full items-center justify-center gap-2">
      <LoaderCircle className="size-4 animate-spin text-copy-muted" />
      <p className="text-sm text-copy-muted">Connecting to canvas…</p>
    </div>
  )
}

interface CanvasProps {
  roomId: string
  canvasUrl: string | null
}

function Canvas({ roomId, canvasUrl }: CanvasProps) {
  return (
    <ClientSideSuspense fallback={<CanvasLoading />}>
      {() => <CanvasFlow roomId={roomId} canvasUrl={canvasUrl} />}
    </ClientSideSuspense>
  )
}

export { Canvas }
