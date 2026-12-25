"use client"

import * as React from "react"
import Image from "next/image"
import { useAuth, UserButton } from "@clerk/nextjs"
import { useOthers } from "@liveblocks/react"
import { Panel, ViewportPortal } from "@xyflow/react"
import { Loader2 } from "lucide-react"

const MAX_VISIBLE_AVATARS = 5

interface PresenceOther {
  connectionId: number
  info: { name: string; avatar: string; color: string }
}

const CURSOR_PATH =
  "M0,0 L13,10.5 L7,10.5 L9.2,15.5 L7.5,16.1 L5.3,11.2 L0.5,14 Z"

function initialsOf(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
  return initials ? initials.toUpperCase() : "?"
}

function CollaboratorAvatar({
  other,
  thinking,
}: {
  other: PresenceOther
  thinking?: boolean
}) {
  const [imageFailed, setImageFailed] = React.useState(false)

  return (
    <div
      className="relative size-7 shrink-0 overflow-visible rounded-full ring-2 ring-[var(--bg-base)]"
      style={{ backgroundColor: other.info.color }}
      title={other.info.name}
    >
      <div className="size-full overflow-hidden rounded-full">
        {other.info.avatar && !imageFailed ? (
          <Image
            src={other.info.avatar}
            alt={other.info.name}
            width={28}
            height={28}
            className="size-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="flex size-full items-center justify-center text-[10px] font-medium text-white">
            {initialsOf(other.info.name)}
          </span>
        )}
      </div>
      {thinking && (
        <span className="absolute -right-0.5 -top-0.5 flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-ai opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-accent-ai" />
        </span>
      )}
    </div>
  )
}

function PresenceAvatars() {
  const { userId } = useAuth()
  const others = useOthers()
  const collaborators = userId
    ? others.filter((other) => other.id !== userId)
    : others
  const visible = collaborators.slice(0, MAX_VISIBLE_AVATARS)
  const overflow = collaborators.length - visible.length

  return (
    <Panel position="top-right">
      <div className="nodrag nopan nowheel flex items-center">
        {collaborators.length > 0 && (
          <>
            <div className="flex -space-x-2">
              {visible.map((other) => (
                <CollaboratorAvatar
                  key={other.connectionId}
                  other={other}
                  thinking={other.presence.thinking}
                />
              ))}
              {overflow > 0 && (
                <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-[10px] font-medium text-copy-secondary ring-2 ring-[var(--bg-base)]">
                  +{overflow}
                </div>
              )}
            </div>
            <div className="mx-2 h-4 w-px bg-surface-border" />
          </>
        )}
        <UserButton appearance={{ elements: { avatarBox: "size-7" } }} />
      </div>
    </Panel>
  )
}

function LiveCursors() {
  const { userId } = useAuth()
  const others = useOthers()

  return (
    <ViewportPortal>
      {others
        .filter(
          (other) =>
            other.id !== userId && other.presence.cursor !== null
        )
        .map((other) => {
          const cursor = other.presence.cursor as {
            x: number
            y: number
          }
          return (
            <div
              key={other.connectionId}
              className="pointer-events-none absolute left-0 top-0"
              style={{
                transform: `translate(${cursor.x}px, ${cursor.y}px)`,
                transition: "transform 120ms linear",
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                className="drop-shadow"
              >
                <path
                  d={CURSOR_PATH}
                  fill={other.info.color}
                  stroke="var(--bg-base)"
                  strokeWidth={1}
                />
              </svg>
              <div
                className="ml-3 inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                style={{
                  backgroundColor: other.info.color,
                  color: "var(--bg-base)",
                }}
              >
                {other.presence.thinking && (
                  <Loader2 className="size-2.5 animate-spin" />
                )}
                {other.info.name}
                {other.presence.status ? (
                  <span className="opacity-75"> · {other.presence.status}</span>
                ) : null}
              </div>
            </div>
          )
        })}
    </ViewportPortal>
  )
}

function CanvasPresence() {
  return (
    <>
      <PresenceAvatars />
      <LiveCursors />
    </>
  )
}

export { CanvasPresence }
