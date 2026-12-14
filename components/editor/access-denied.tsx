import { Lock } from "lucide-react"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

function AccessDenied() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl border border-surface-border bg-surface">
        <Lock className="size-5 text-copy-muted" />
      </div>
      <h1 className="text-xl font-semibold text-copy-primary">
        You don&apos;t have access to this project
      </h1>
      <p className="max-w-sm text-sm text-copy-muted">
        This project doesn&apos;t exist or hasn&apos;t been shared with you.
      </p>
      <Link href="/editor" className={buttonVariants({ variant: "outline" })}>
        Back to projects
      </Link>
    </div>
  )
}

export { AccessDenied }
