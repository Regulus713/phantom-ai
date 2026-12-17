"use client"

import * as React from "react"
import {
  useCreateFeedMessage,
  useFeedMessages,
  useOthers,
  useSelf,
} from "@liveblocks/react"
import { useRealtimeRun } from "@trigger.dev/react-hooks"
import { Bot, Download, FileText, Loader2, Send, X } from "lucide-react"

import type { designAgent } from "@/trigger/design-agent"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  AI_CHAT_FEED_ID,
  AI_STATUS_FEED_ID,
  aiChatMessageSchema,
  aiStatusMessageSchema,
} from "@/types/tasks"

interface AiSidebarProps {
  isOpen: boolean
  onClose: () => void
  roomId: string
}

const AI_SENDER = "Phantom AI"

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
]

function AiSidebar({ isOpen, onClose, roomId }: AiSidebarProps) {
  const [draft, setDraft] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const [sendError, setSendError] = React.useState(false)
  const [activeRun, setActiveRun] = React.useState<{
    runId: string
    publicToken: string
  } | null>(null)

  const { messages: statusFeedMessages } = useFeedMessages(AI_STATUS_FEED_ID)
  const { messages: chatFeedMessages } = useFeedMessages(AI_CHAT_FEED_ID)
  const createFeedMessage = useCreateFeedMessage()
  const myName = useSelf((me) => me.info.name)
  const isGenerating = useOthers((others) =>
    others.some((other) => other.presence.thinking)
  )

  const latestStatusMessage = statusFeedMessages?.[statusFeedMessages.length - 1]
  const parsedStatus = latestStatusMessage
    ? aiStatusMessageSchema.safeParse(latestStatusMessage.data)
    : null
  const statusText = parsedStatus?.success ? parsedStatus.data.text : undefined
  const statusTextRef = React.useRef<string | undefined>(undefined)
  React.useEffect(() => {
    statusTextRef.current = statusText
  }, [statusText])

  const { run } = useRealtimeRun<typeof designAgent>(activeRun?.runId, {
    accessToken: activeRun?.publicToken,
    enabled: !!activeRun,
    skipColumns: ["payload", "output"],
    onComplete: (completedRun) => {
      const latest = statusTextRef.current
      const content =
        latest &&
        (latest.startsWith("Done") ||
          latest.startsWith("Design generation failed"))
          ? latest
          : completedRun.isSuccess
            ? "Done — your design is on the canvas."
            : "Design generation failed — please try again."
      void createFeedMessage(AI_CHAT_FEED_ID, {
        sender: AI_SENDER,
        role: "assistant",
        content,
        timestamp: Date.now(),
      }).catch(() => {})
      setActiveRun(null)
    },
  })
  const runActive =
    !!activeRun &&
    !(run?.isCompleted || run?.isFailed || run?.isCancelled)
  const isBusy = isGenerating || runActive

  const chatMessages = (chatFeedMessages ?? [])
    .map((message) => {
      const parsed = aiChatMessageSchema.safeParse(message.data)
      return parsed.success ? { id: message.id, ...parsed.data } : null
    })
    .filter((message) => message !== null)

  const send = async () => {
    const content = draft.trim()
    if (!content || sending || isBusy) {
      return
    }
    setSending(true)
    try {
      await createFeedMessage(AI_CHAT_FEED_ID, {
        sender: myName ?? "You",
        role: "user",
        content,
        timestamp: Date.now(),
      })
    } catch {
      setSendError(true)
      setSending(false)
      return
    }
    setSendError(false)
    try {
      const response = await fetch("/api/ai/design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: content, roomId }),
      })
      const data = (await response.json().catch(() => null)) as {
        runId?: unknown
        publicToken?: unknown
      } | null
      if (
        !response.ok ||
        typeof data?.runId !== "string" ||
        typeof data?.publicToken !== "string"
      ) {
        throw new Error("Design request failed")
      }
      setActiveRun({ runId: data.runId, publicToken: data.publicToken })
      setDraft("")
    } catch {
      void createFeedMessage(AI_CHAT_FEED_ID, {
        sender: AI_SENDER,
        role: "assistant",
        content: "Design request failed — please try again.",
        timestamp: Date.now(),
      }).catch(() => {})
    } finally {
      setSending(false)
    }
  }

  return (
    <aside
      className={cn(
        "fixed top-16 right-4 bottom-4 z-40 flex w-80 flex-col overflow-hidden rounded-xl border border-surface-border bg-base/95 shadow-xl backdrop-blur transition-transform duration-150 ease-out",
        isOpen ? "translate-x-0" : "translate-x-[calc(100%+1.25rem)]"
      )}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <Bot className="size-4 shrink-0 text-accent-ai-text" />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-copy-primary">
            AI Workspace
          </h2>
          <p className="text-xs text-copy-muted">
            Collaborate with Phantom AI
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close AI panel"
        >
          <X className="size-4" />
        </Button>
      </div>
      <Tabs
        defaultValue="architect"
        className="flex min-h-0 flex-1 flex-col gap-0"
      >
        <TabsList className="mx-4 w-auto">
          <TabsTrigger
            value="architect"
            className="flex-1 data-[active]:bg-accent-ai data-[active]:text-white"
          >
            AI Architect
          </TabsTrigger>
          <TabsTrigger
            value="specs"
            className="flex-1 data-[active]:bg-accent-ai data-[active]:text-white"
          >
            Specs
          </TabsTrigger>
        </TabsList>
        <TabsContent
          value="architect"
          className="flex min-h-0 flex-1 flex-col"
        >
          <ScrollArea className="min-h-0 flex-1">
            {chatMessages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-8 text-center">
                <div className="flex size-10 items-center justify-center rounded-full border border-surface-border bg-elevated">
                  <Bot className="size-5 text-accent-ai-text" />
                </div>
                <p className="text-xs text-copy-muted">
                  Describe the system you want and Phantom AI will draft
                  the architecture on your canvas.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setDraft(prompt)}
                      className="rounded-full bg-subtle px-3 py-1.5 text-xs text-accent-ai-text transition-colors hover:bg-elevated"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3 px-4 py-3">
                {chatMessages.map((message) => {
                  const isAssistant = message.role === "assistant"
                  const isMine = !isAssistant && message.sender === myName
                  return (
                    <div
                      key={message.id}
                      className={cn(
                        "w-fit max-w-[85%] rounded-2xl px-3 py-2 text-xs",
                        isAssistant
                          ? "mr-auto border border-surface-border bg-elevated text-copy-primary"
                          : isMine
                            ? "ml-auto bg-success text-base"
                            : "mr-auto bg-success text-base"
                      )}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <p
                        className={cn(
                          "mt-1 text-[10px]",
                          isAssistant ? "text-copy-muted" : "text-base/60"
                        )}
                      >
                        {message.sender} ·{" "}
                        {new Date(message.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </ScrollArea>
          <div className="border-t border-surface-border">
            {isBusy && (
              <div className="mx-3 mt-3 flex items-center gap-2 rounded-md bg-elevated px-2.5 py-1.5 text-xs text-success">
                <Loader2 className="size-3.5 shrink-0 animate-spin" />
                <span className="truncate">
                  {statusText ?? "Phantom AI is working…"}
                </span>
              </div>
            )}
            <div className="flex items-end gap-2 p-3">
              <Textarea
                value={draft}
                placeholder="Describe your system..."
                disabled={isBusy}
                className="max-h-40 min-h-[72px] flex-1 resize-none field-sizing-content text-xs"
                onChange={(event) => {
                  setDraft(event.target.value)
                  setSendError(false)
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault()
                    send()
                  }
                }}
              />
              <Button
                size="icon-sm"
                aria-label={isBusy ? "Generation in progress" : "Send message"}
                className="bg-success text-base hover:bg-success/90"
                onClick={send}
                disabled={isBusy || sending}
              >
                {isBusy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
              </Button>
            </div>
            {sendError && (
              <p className="px-3 pb-3 text-xs text-error">
                Message couldn&apos;t be sent — try again.
              </p>
            )}
          </div>
        </TabsContent>
        <TabsContent
          value="specs"
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <div className="space-y-3 p-4">
            <Button className="w-full bg-accent-ai text-white hover:bg-accent-ai/90">
              Generate Spec
            </Button>
            <div className="space-y-2 rounded-xl border border-surface-border bg-elevated p-3">
              <div className="flex items-center gap-2">
                <FileText className="size-4 shrink-0 text-accent-ai-text" />
                <span className="truncate text-sm font-medium text-copy-primary">
                  system-spec.md
                </span>
              </div>
              <p className="line-clamp-3 text-xs text-copy-muted">
                Demo spec — generated documents will summarize the
                canvas architecture, components, data flow, and API
                surface here.
              </p>
              <Button
                variant="outline"
                size="sm"
                disabled
                className="w-full"
              >
                <Download className="size-4" />
                Download
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </aside>
  )
}

export { AiSidebar }
