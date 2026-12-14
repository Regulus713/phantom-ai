"use client"

import * as React from "react"
import Image from "next/image"
import { Check, Copy, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Project } from "@/generated/prisma/client"
import { useProjectMembers } from "@/hooks/use-project-members"

interface ShareDialogProps {
  project: Project
  isOwner: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

function ShareDialog({ project, isOwner, open, onOpenChange }: ShareDialogProps) {
  const { members, loading, pending, error, invite, remove } =
    useProjectMembers(project.id, open)
  const [email, setEmail] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const copyTimer = React.useRef<number | null>(null)

  const link =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}/editor/${project.id}`

  React.useEffect(() => {
    return () => {
      if (copyTimer.current) {
        window.clearTimeout(copyTimer.current)
      }
    }
  }, [])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      if (copyTimer.current) {
        window.clearTimeout(copyTimer.current)
      }
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable — leave the button unchanged.
    }
  }

  const onInvite = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void invite(email.trim()).then((ok) => {
      if (ok) {
        setEmail("")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-copy-primary">
            Share &ldquo;{project.name}&rdquo;
          </DialogTitle>
          <DialogDescription>
            Collaborators can view and edit this workspace.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <Input
              readOnly
              value={link}
              onFocus={(event) => event.target.select()}
              aria-label="Project link"
              className="text-copy-secondary"
              suppressHydrationWarning
            />
            <Button
              variant="outline"
              onClick={() => void copyLink()}
              className="shrink-0"
            >
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>

          {isOwner && (
            <form onSubmit={onInvite} className="flex gap-2">
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Collaborator email"
                disabled={pending}
                aria-label="Collaborator email"
                className="text-copy-primary"
              />
              <Button
                type="submit"
                disabled={pending || !email.trim()}
                className="shrink-0"
              >
                Invite
              </Button>
            </form>
          )}

          {error && <p className="text-xs text-error">{error}</p>}

          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium text-copy-muted">
              People with access
            </p>
            {loading ? (
              <p className="py-2 text-xs text-copy-muted">Loading…</p>
            ) : members.length === 0 ? (
              <p className="py-2 text-xs text-copy-muted">
                No collaborators yet.
              </p>
            ) : (
              <ScrollArea className="max-h-56">
                <div className="flex flex-col gap-1">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 rounded-lg py-1.5 pr-1"
                    >
                      {member.imageUrl ? (
                        <Image
                          src={member.imageUrl}
                          alt=""
                          width={28}
                          height={28}
                          className="size-7 shrink-0 rounded-full"
                        />
                      ) : (
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-subtle text-xs text-copy-secondary">
                          {(member.name || member.email || "?")[0].toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-copy-primary">
                          {member.name ||
                            member.email ||
                            "Project owner"}
                        </p>
                        {member.name && member.email && (
                          <p className="truncate text-xs text-copy-muted">
                            {member.email}
                          </p>
                        )}
                      </div>
                      {member.role === "owner" ? (
                        <span className="rounded-full bg-subtle px-2 py-0.5 text-xs text-copy-secondary">
                          Owner
                        </span>
                      ) : (
                        isOwner && (
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Remove ${member.email}`}
                            disabled={pending}
                            onClick={() => void remove(member.id)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { ShareDialog }
