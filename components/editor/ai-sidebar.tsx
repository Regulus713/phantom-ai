"use client"

import * as React from "react"
import { Bot, Download, FileText, Send, X } from "lucide-react"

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

interface AiSidebarProps {
  isOpen: boolean
  onClose: () => void
}

interface ChatMessage {
  id: number
  role: "user" | "assistant"
  content: string
}

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
]

function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [draft, setDraft] = React.useState("")
  const messageCounter = React.useRef(0)

  const send = () => {
    const content = draft.trim()
    if (!content) {
      return
    }
    setMessages((current) => [
      ...current,
      { id: messageCounter.current++, role: "user", content },
      {
        id: messageCounter.current++,
        role: "assistant",
        content:
          "Preview mode — generation isn't wired up yet, but this is where the response lands.",
      },
    ])
    setDraft("")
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
            {messages.length === 0 ? (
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
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "w-fit max-w-[85%] rounded-2xl px-3 py-2 text-xs",
                      message.role === "user"
                        ? "ml-auto border-2 border-brand/50 bg-accent-dim text-copy-primary"
                        : "mr-auto border border-surface-border bg-elevated text-accent-ai-text"
                    )}
                  >
                    {message.content}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
          <div className="flex items-end gap-2 border-t border-surface-border p-3">
            <Textarea
              value={draft}
              placeholder="Describe your system..."
              className="max-h-40 min-h-[72px] flex-1 resize-none field-sizing-content text-xs"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault()
                  send()
                }
              }}
            />
            <Button
              size="icon-sm"
              aria-label="Send message"
              className="bg-accent-ai text-white hover:bg-accent-ai/90"
              onClick={send}
            >
              <Send className="size-4" />
            </Button>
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
