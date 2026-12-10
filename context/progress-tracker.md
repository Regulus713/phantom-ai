# Progress Tracker

Update this file after every meaningful implementation
change, make sure you index each meaningful change.

## Current Phase

- In progress

## Current Goal

- Feature spec 02: editor chrome — COMPLETE.
  Awaiting next spec.

## Completed

- `context/feature-specs/02-editor.md` —
  `components/editor/editor-navbar.tsx` (h-14 top bar,
  left/center/right slots, PanelLeftOpen/Close toggle)
  and `components/editor/project-sidebar.tsx` (fixed
  floating overlay, slide-in, Projects header, My
  Projects/Shared tabs with empty states, New Project
  button). Dialog pattern ready via generated
  `components/ui/dialog.tsx` (title/description/footer
  slots on dark tokens).
- `context/feature-specs/01-design-system.md` —
  shadcn/ui initialized (`components.json`, base-nova
  style on `@base-ui/react`), components added:
  Button, Card, Dialog, Input, Tabs, Textarea,
  ScrollArea. `lucide-react` installed. `lib/utils.ts`
  exports `cn()` (re-exports the `cn` package —
  compiled clsx + tailwind-merge). Phantom dark theme
  authored in `app/globals.css`; `<html>` gets
  `class="dark"` in `app/layout.tsx`.

## In Progress

- None.

## Next Up

- Next feature spec in `context/feature-specs/`.

## Open Questions

- `context/architecture.md` is still a template —
  stack, boundaries, storage model, auth model, and
  invariants need to be filled in.

## Architecture Decisions

- Dark theme is applied at `:root` (no light mode) and
  `<html class="dark">` activates generated components'
  `dark:` variants. `color-scheme: dark` set for
  native UI.
- shadcn semantic vars (`--background`, `--popover`,
  `--ring`, etc.) alias Phantom primitives so
  generated `components/ui/*` stay unmodified while
  matching the theme.
- Radius tokens kept at Tailwind defaults (xl=12px,
  2xl=16px, 3xl=24px) so our radius scale in
  `ui-context.md` holds; `--radius-*` are also emitted
  as real vars because generated components reference
  `var(--radius-md)` in arbitrary values.
- shadcn style is `base-nova` (Base UI + `cn` package
  + `tw-animate-css` + `shadcn/tailwind.css`), NOT the
  classic Radix setup — do not hand-write Radix-based
  components.

## Session Notes

- Next.js 16.5 + React 19 + Tailwind CSS 4.3
  (Turbopack loader via `@tailwindcss/turbopack`).
- Utility names available: `bg-base`, `bg-surface`,
  `bg-elevated`, `bg-subtle`, `border-surface-border`,
  `border-subtle-border`, `text-copy-primary`,
  `text-copy-secondary`, `text-copy-muted`,
  `text-copy-faint`, `text-brand`/`bg-brand`,
  `bg-accent-dim`, `bg-accent-ai`,
  `text-accent-ai-text`, `text-error`/`bg-error`,
  `text-success`, `text-warning`.
- Verified: `npm run build` + `npm run lint` pass;
  compiled CSS contains no light-theme values; `cn()`
  merges Tailwind classes correctly.
- `components/ui/*` are generated shadcn files — do
  not modify after install.
