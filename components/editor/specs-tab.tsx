"use client"

import * as React from "react"
import { Download, FileText, Loader2 } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useProjectSpecs } from "@/hooks/use-project-specs"
import { useSpecGeneration } from "@/hooks/use-spec-generation"
import { formatSpecCreatedAt, specDownloadPath } from "@/lib/specs"
import { cn } from "@/lib/utils"
import type { ProjectSpecSummary } from "@/types/specs"

import { SpecPreviewDialog } from "./spec-preview-dialog"

interface SpecsTabProps {
  projectId: string
}

function SpecsTab({ projectId }: SpecsTabProps) {
  const { specs, loading, error, reload } = useProjectSpecs(projectId)
  const {
    generate,
    generating,
    error: generationError,
  } = useSpecGeneration(projectId, reload)
  const [selectedSpec, setSelectedSpec] =
    React.useState<ProjectSpecSummary | null>(null)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
      <Button
        className="w-full bg-accent-ai text-white hover:bg-accent-ai/90"
        disabled={generating}
        onClick={() => void generate()}
      >
        {generating && <Loader2 className="size-4 animate-spin" />}
        {generating ? "Generating spec…" : "Generate Spec"}
      </Button>
      {generationError && (
        <p className="text-center text-xs text-error">{generationError}</p>
      )}

      {loading ? (
        <div className="flex flex-1 items-center justify-center gap-2 text-copy-muted">
          <Loader2 className="size-4 animate-spin" />
          <span className="text-sm">Loading specs…</span>
        </div>
      ) : error ? (
        <p className="py-8 text-center text-sm text-error">{error}</p>
      ) : specs.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <FileText className="size-8 text-copy-muted" />
          <p className="text-sm font-medium text-copy-primary">No specs yet</p>
          <p className="text-xs text-copy-muted">
            Generated specifications will appear here.
          </p>
        </div>
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-2 pr-2">
            {specs.map((spec) => (
              <div
                key={spec.id}
                className="flex items-center gap-1 rounded-xl border border-surface-border bg-elevated p-2"
              >
                <button
                  type="button"
                  aria-label={`Preview ${spec.filename}`}
                  title={spec.filename}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-subtle focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  onClick={() => setSelectedSpec(spec)}
                >
                  <FileText className="size-4 shrink-0 text-accent-ai-text" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-copy-primary">
                      {spec.filename}
                    </span>
                    <time
                      dateTime={spec.createdAt}
                      className="block text-xs text-copy-muted"
                    >
                      {formatSpecCreatedAt(spec.createdAt)}
                    </time>
                  </span>
                </button>
                <a
                  href={specDownloadPath(projectId, spec.id)}
                  aria-label={`Download ${spec.filename}`}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "icon-sm" })
                  )}
                >
                  <Download className="size-4" />
                </a>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}

      {selectedSpec && (
        <SpecPreviewDialog
          key={selectedSpec.id}
          projectId={projectId}
          spec={selectedSpec}
          onClose={() => setSelectedSpec(null)}
        />
      )}
    </div>
  )
}

export { SpecsTab }
