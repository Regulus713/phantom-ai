"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { ProjectDialogs } from "@/hooks/use-project-dialogs"

function ProjectDialogs({ dialogs }: { dialogs: ProjectDialogs }) {
  const { dialog, target, name, setName, slug, error, loading, close, submit } =
    dialogs

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submit()
  }

  const nameError = error ? (
    <p className="text-xs text-error">{error}</p>
  ) : null

  return (
    <>
      <Dialog open={dialog === "create"} onOpenChange={(open) => !open && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-copy-primary">Create project</DialogTitle>
            <DialogDescription>
              Name your new architecture workspace.
            </DialogDescription>
          </DialogHeader>
          <form id="create-project" onSubmit={onSubmit} className="flex flex-col gap-2">
            <Input
              autoFocus
              className="text-copy-primary"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Project name"
              disabled={loading}
              aria-invalid={!!error}
            />
            {nameError}
            <p className="text-xs text-copy-muted">
              Slug:{" "}
              <span className="font-mono text-copy-secondary">
                {slug || "my-project"}
              </span>
            </p>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              type="submit"
              form="create-project"
              disabled={loading || !name.trim()}
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "rename"} onOpenChange={(open) => !open && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-copy-primary">Rename project</DialogTitle>
            <DialogDescription>
              Renaming &ldquo;{target?.name}&rdquo;
            </DialogDescription>
          </DialogHeader>
          <form id="rename-project" onSubmit={onSubmit} className="flex flex-col gap-2">
            <Input
              autoFocus
              className="text-copy-primary"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Project name"
              disabled={loading}
              aria-invalid={!!error}
            />
            {nameError}
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              type="submit"
              form="rename-project"
              disabled={loading || !name.trim()}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "delete"} onOpenChange={(open) => !open && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-copy-primary">Delete project</DialogTitle>
            <DialogDescription>
              This will permanently delete &ldquo;{target?.name}&rdquo;. This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button variant="destructive" onClick={() => void submit()} disabled={loading}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export { ProjectDialogs }
