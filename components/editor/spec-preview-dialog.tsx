"use client"

import * as React from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Download, Loader2 } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatSpecCreatedAt, specDownloadPath } from "@/lib/specs"
import { cn } from "@/lib/utils"
import type { ProjectSpecSummary } from "@/types/specs"

const MARKDOWN_CLASSNAME = [
  "space-y-3 text-sm leading-6 text-copy-secondary",
  "[&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-surface-border [&_blockquote]:pl-3 [&_blockquote]:text-copy-muted",
  "[&_code]:rounded [&_code]:bg-subtle [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-copy-primary",
  "[&_h1]:mt-6 [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:text-copy-primary",
  "[&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-copy-primary",
  "[&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-copy-primary",
  "[&_h4]:mt-4 [&_h4]:text-sm [&_h4]:font-semibold [&_h4]:text-copy-primary",
  "[&_hr]:border-surface-border",
  "[&_img]:max-w-full [&_img]:rounded-xl",
  "[&_li]:marker:text-copy-muted",
  "[&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-surface-border [&_pre]:bg-base [&_pre]:p-3",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_strong]:font-semibold [&_strong]:text-copy-primary",
  "[&_table]:w-full [&_table]:border-collapse [&_table]:text-xs",
  "[&_td]:border [&_td]:border-surface-border [&_td]:px-2 [&_td]:py-1.5",
  "[&_th]:border [&_th]:border-surface-border [&_th]:bg-subtle [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:text-copy-primary",
  "[&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
].join(" ")

interface SpecPreviewDialogProps {
  projectId: string
  spec: ProjectSpecSummary
  onClose: () => void
}

function SpecPreviewDialog({
  projectId,
  spec,
  onClose,
}: SpecPreviewDialogProps) {
  const [content, setContent] = React.useState<string | null>(null)
  const [error, setError] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    const controller = new AbortController()

    void fetch(specDownloadPath(projectId, spec.id), {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Spec preview request failed")
        }
        return response.text()
      })
      .then((markdown) => {
        if (!cancelled) {
          setContent(markdown)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(true)
        }
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [projectId, spec.id])

  const loading = content === null && !error

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-hidden rounded-3xl border-surface-border bg-elevated sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="pr-8 text-copy-primary">
            {spec.filename}
          </DialogTitle>
          <DialogDescription className="text-copy-muted">
            Generated {formatSpecCreatedAt(spec.createdAt)}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[55vh] rounded-xl border border-surface-border bg-base">
          <div className="p-4">
            {loading ? (
              <div className="flex h-24 items-center justify-center gap-2 text-copy-muted">
                <Loader2 className="size-4 animate-spin" />
                <span className="text-sm">Loading spec…</span>
              </div>
            ) : error ? (
              <p className="py-8 text-center text-sm text-error">
                Could not load this spec.
              </p>
            ) : (
              <div className={MARKDOWN_CLASSNAME}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {content ?? ""}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <a
            href={specDownloadPath(projectId, spec.id)}
            aria-label={`Download ${spec.filename}`}
            className={cn(
              buttonVariants(),
              "bg-accent-ai text-white hover:bg-accent-ai/90"
            )}
          >
            <Download className="size-4" />
            Download
          </a>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { SpecPreviewDialog }
