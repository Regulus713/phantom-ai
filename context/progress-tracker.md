# Progress Tracker

Update this file after every meaningful implementation
change, make sure you index and number each meaningful change.

for current phase, use the current feature spec as reference.

for current goal, give a description of what needs to be done.

## Current Phase

- `context/feature-specs/29-spec-ui-integration.md` —
  editor Specs tab list, Markdown preview, and download
  integration complete.

## Current Goal

- `context/feature-specs/29-spec-ui-integration.md` —
  show persisted project specs in the existing AI sidebar,
  preview their Markdown through application routes, and let
  the browser download them securely. COMPLETE — awaiting
  next spec.

## Completed

- Dev-environment fix for the pg SSL warning reported in
  `context/current-issues.md` (no code or schema changes):
  1. Cause: `DATABASE_URL` ended with `sslmode=require`, and
     `pg-connection-string` v2 (via `pg` v8, used by
     `@prisma/adapter-pg` in `lib/prisma.ts`) emits a one-time
     process warning because `require`/`prefer`/`verify-ca` are
     deprecated aliases for `verify-full`. Next.js dev surfaced
     the process warning in the overlay as a "Console Error"
     attributed to `EditorLayout`.
  2. Fix: `sslmode=require` → `sslmode=verify-full` in `.env`
     and `.env.local`. Behavior is identical (pg v8 already
     treats `require` as `verify-full`) and the app is future-
     proofed for pg v9, where `require` weakens to libpq
     semantics.
  Verified: parsing emits zero warnings and a live
  `SELECT 1` against the database succeeds over `verify-full`.
  Note: a regenerated Prisma Postgres connection string will
  ship with `sslmode=require` again; re-apply the edit if the
  URL is ever rotated.

- `context/feature-specs/29-spec-ui-integration.md` — root-cause
  fix for "Could not load specs.":
  1. Cause: `GET /api/projects/[projectId]/specs` threw
     `TypeError: Cannot read properties of undefined (reading
     'findMany')` (dev log). The dev server (started before the
     feature-28 `prisma generate`) kept serving the
     `PrismaClient` instance cached on `globalThis`, which
     predates the `ProjectSpec` model, so `prisma.projectSpec`
     was `undefined`. HMR reloaded the regenerated client class,
     but `lib/prisma.ts` reused the stale instance.
  2. `lib/prisma.ts`: the dev cache is reused only when it is an
     `instanceof` the currently loaded `PrismaClient`; after a
     regeneration a fresh client is created and re-cached. No UI,
     API, or schema changes were needed — list, preview dialog,
     and download wiring already match the spec.
  Verified: `npx tsc --noEmit`, `eslint lib/prisma.ts`, and
  `npm run build` pass.

- Specs tab Generate Spec wiring (user-approved follow-up; spec
  27 excluded frontend and spec 29 excluded generation):
  1. `hooks/use-spec-generation.ts` (new): on demand reads the
     room's `flow` storage (`root.toJSON()`, the
     `useLiveblocksFlow` default key) and the AI chat feed,
     validates them with the existing `specNodeSchema` /
     `specEdgeSchema` / `aiChatMessageSchema`, posts to
     `POST /api/ai/spec`, fetches the run-scoped token from
     `POST /api/ai/spec/token`, and follows the run with
     `useRealtimeRun` (`payload`/`output` skipped, so no spec
     content reaches the client). Exposes `generate`,
     `generating`, and `error`.
  2. `hooks/use-project-specs.ts`: adds `reload()` (version
     counter in the effect deps); existing list stays visible
     while refetching.
  3. `components/editor/specs-tab.tsx`: Generate Spec button
     calls `generate`, shows a spinner and "Generating spec…"
     while running, shows an inline error on failure, and
     reloads the list when the run succeeds.
  No backend, schema, or global-state changes. Verified:
  `npx tsc --noEmit`, eslint on changed files, and
  `npm run build` pass; the storage snapshot schema parsed the
  live `flow` documents of two existing project rooms
  (10 nodes/9 edges and 3 nodes/2 edges).

- Vercel build fix (`Module not found: Can't resolve
  '@/generated/prisma/client'`): `/generated/` is gitignored, so
  the client only exists if `prisma generate` runs on the build
  machine. `package.json` `build` is now
  `prisma generate && next build`, so every build generates the
  client itself instead of relying on `postinstall`.
  `prisma.config.ts` reads `process.env.DATABASE_URL` instead of
  `env("DATABASE_URL")`, which threw during `prisma generate`
  when the variable was absent (generate needs no database).
  Verified on a fresh clone with no `generated/` folder:
  `npm install` and `npm run build` pass.

- `context/feature-specs/29-spec-ui-integration.md` —
  1. `app/api/projects/[projectId]/specs/route.ts` (new):
     thin read-only metadata prerequisite. Feature 29 assumed
     an existing ProjectSpec list API, but feature 28 had only
     shipped the download route; this endpoint completes that
     presumed API surface without changing generation or
     persistence behavior. GET applies the same identity,
     project-existence, and owner/collaborator checks as the
     download route; returns newest-first `{specs}` containing
     only `id`, derived `filename` (`spec-{id}.md`), and ISO
     `createdAt`; `filePath`/Blob URL is never serialized;
     response is `Cache-Control: private, no-store`.
  2. `types/specs.ts` (new): Zod `projectSpecSummarySchema`
     and `{specs}` response schema shared with the client;
     `lib/specs.ts` centralizes the download path and compact
     timestamp formatting.
  3. `hooks/use-project-specs.ts` (new): local client-side
     metadata fetch matching existing hooks patterns —
     validates the unknown response with Zod, exposes
     loading/error/list state, ignores late responses, and
     aborts on cleanup/project change. No global state added.
  4. `components/editor/specs-tab.tsx` (new): replaces the
     demo spec card while preserving the existing Specs-tab
     layout and Generate Spec button. Shows loading, error,
     empty, and compact scrollable list states; each row is a
     keyboard-focusable preview button displaying filename and
     localized `createdAt`, plus a separate secure download
     link. Download links navigate to the application endpoint
     without a forcing `download` attribute so error responses
     cannot be saved as Markdown; successful responses rely on
     the route's attachment disposition and correct filename.
  5. `components/editor/spec-preview-dialog.tsx` (new):
     shadcn `Dialog`/`ScrollArea` preview opened for the
     selected spec. Markdown is fetched only through the
     authenticated application download endpoint, never Blob;
     response body is held only in dialog-local ephemeral
     state, aborted on cleanup, and discarded when the dialog
     unmounts. Renders Markdown with `react-markdown` +
     `remark-gfm` using existing design tokens for headings,
     text, code, tables, links, lists, and blockquotes.
     Includes explicit Close and Download actions; Base UI
     dialog supplies focus management, backdrop dismissal, and
     Escape keyboard close.
  6. `components/editor/ai-sidebar.tsx`: Specs tab now mounts
     `SpecsTab` keyed by `roomId` (the project id), preserving
     the existing sidebar, tabs, positioning, and AI Architect
     behavior.
  7. `package.json`: added `react-markdown@^10.1.0` and
     `remark-gfm@^4.0.1` for safe Markdown/GFM rendering.
  8. `context/architecture.md`: invariant added documenting
     that private Blob artifact content is consumed through
     authenticated application routes rather than client-side
     Blob URLs.
  Scope notes: no generation, persistence, canvas, realtime,
  or global-state behavior was added. The pre-existing
  Generate Spec button remains unwired because triggering spec
  generation is outside feature 29; automatic list refresh
  after a future generation flow is also left to that future
  integration. Verified: `npx tsc --noEmit`, `npm run lint`,
  and `npm run build` pass; a Node render smoke test confirmed
  `react-markdown` + `remark-gfm` render headings and tables.

- `context/feature-specs/28-specs-presistence-download.md` —
  1. `prisma/models/project-spec.prisma` (new): `ProjectSpec`
     (`id` cuid default, required `projectId` relation to
     `Project` with cascade delete, `filePath`, `createdAt`,
     `@@index([projectId,createdAt])`); `Project.specs`
     back-relation added. Migration
     `20261224040155_add_project_spec` applied; client regenerated.
  2. `trigger/generate-spec.ts`: after Gemini returns nonempty
     Markdown, generates a UUID spec id, uploads Markdown to
     private Vercel Blob at `specs/{projectId}/{specId}.md`
     with `text/markdown`, then creates the `ProjectSpec` row
     with `filePath=blob.url` (same blob-first → metadata
     pattern as canvas; orphaned blob deleted if metadata
     create fails). Adds `persisting` run metadata before the
     existing done/complete transition; task output remains
     plain Markdown.
  3. `trigger.config.ts`: `prismaExtension({mode:"modern"})`
     added because the Prisma 7 client is now used inside a
     Trigger.dev task.
  4. `lib/project-access.ts`: owner/collaborator check factored
     into reusable `hasProjectAccess` with no behavior change
     to `getAccessibleProject`.
  5. `app/api/projects/[projectId]/specs/[specId]/download/
     route.ts` (new): GET → 401 unauthenticated, 404 missing
     project, 403 owner/collaborator access failure, 404
     missing/cross-project/incomplete spec; fetches
     `ProjectSpec.filePath` through private Blob `get` and
     streams it as `text/markdown; charset=utf-8` with
     `Content-Disposition: attachment` + `Cache-Control:
     private, no-store`. Blob URL is never exposed. No
     `Content-Length` is copied because private Blob streaming
     can report size 0/omit length even when content exists.
  6. `context/architecture.md`: spec-generation output line
     corrected from filesystem to Vercel Blob (matching the
     already-documented storage model).
  Verified: `npx prisma validate`, `npx tsc --noEmit`,
  `npm run lint`, and `npm run build` pass. Live run
  `run_06hachep02k9favlhdmigu2ka2` completed on worker version
  `20261224.9`; after adding the Prisma extension, the dev
  worker reloaded `generate-spec` on `20261224.11`. Database/blob
  verification found the new row in `generation-test-l1flzv`,
  a private Blob URL containing the spec id, pathname
  `specs/generation-test-l1flzv/{specId}.md`, content type
  `text/markdown`, and Markdown beginning `# Technical
  Specification` (4301 chars). Test artifact remains in the
  generation-test project.

- `context/feature-specs/27-spec-generation-flow.md` —
  1. `types/spec-generation.ts` (new): shared Zod contract —
     `specGenerationRequestSchema` (`roomId`, `chatHistory`
     using the existing `aiChatMessageSchema`, `nodes`,
     `edges`) and `generateSpecPayloadSchema` extending it
     with the server-derived `projectId`. Canvas node/edge
     schemas validate ids, positions/endpoints, and optional
     labels/shape/color while stripping unrelated React Flow
     fields.
  2. `app/api/ai/spec/route.ts`: auth via
     `getCurrentIdentity`, Zod body validation (400), access
     resolved with `getAccessibleProject(roomId, identity)`
     (403; client-supplied `projectId` ignored), triggers
     `generate-spec` with `project.id`, stores `TaskRun`
     `{runId, projectId, userId}`, returns `{runId}` (201).
  3. `app/api/ai/spec/token/route.ts`: Clerk auth + Zod
     `runId` validation, `TaskRun` must exist and belong to
     the caller else 404, returns a run-scoped public token
     with `expirationTime: "1h"`.
  4. `trigger/generate-spec.ts`: `schemaTask` id
     `generate-spec`, Gemini `gemini-3.5-flash-lite` via
     `createGoogle` + `generateText` (same key fallback and
     minimal-thinking provider options as the design agent),
     compact canvas/chat prompt, metadata `stage`/`status`
     transitions starting → generating → done/complete or
     error, structured logging, errors rethrown for retries.
     Output is a trimmed plain Markdown string; empty output
     throws. No spec persistence or frontend logic added per
     scope limits.
  Verified: `npm run lint`, `npx tsc --noEmit`, and
  `npm run build` pass; Trigger dev worker registered
  `generate-spec`; live dev run
  `run_06hac5nlbqmt3t5s3i451934a2` completed with Markdown
  output and metadata `{stage:"done",status:"complete"}`.

- Design agent latency pass (reversible — full
  before/after + revert steps in
  `context/performance-tuning.md`), all in
  `trigger/design-agent.ts`:
  1. `GEMINI_MODEL` → `gemini-3.5-flash-lite`
     (latency-optimized, largest free-tier quota;
     gemini-2.5 deprecated, 3.8-flash free tier
     only 20 req/day).
  2. `generateObject` gets `providerOptions.google.
     thinkingConfig.thinkingLevel: "minimal"` — 3.x
     models use thinking LEVELS (budget 0
     unsupported); dominant latency cost removed,
     fewer metered tokens per call.
  3. Apply-loop presence writes now fire-and-forget
     into `pendingPresence[]` + `Promise.allSettled`
     before mutation end — was N sequential REST
     round-trips. The allSettled gate is required:
     a late `thinking:true` write (120s ttl) after
     the completion clear would lock the sidebar
     input for 2 minutes.
  Verified: `npm run build` + `npm run lint` pass.
  Watch-items: plan quality on complex prompts (try
  "low" before reverting), AI cursor smoothness.

- `context/feature-specs/26-design-agent-frontend.md` —
  1. `app/api/ai/design/route.ts`: `projectId` now
     optional (falls back to `roomId` — project id =
     room id); response is `{runId, publicToken}`
     (201) — mints `triggerAuth.createPublicToken`
     scoped `read.runs:[runId]` inline so the client
     needs no second call. Standalone `/token` route
     untouched.
  2. `editor-shell.tsx`: `AiSidebar` gets
     `roomId={activeProject.id}`.
  3. `ai-sidebar.tsx` submit flow: send → push user
     message to `ai-chat` → `POST /api/ai/design`
     `{prompt, roomId}` → validate `{runId,
     publicToken}` strings → `setActiveRun`; draft
     clears on full success; POST failure pushes
     assistant error message into `ai-chat` ("Show
     errors as messages in ai-chat feed").
  4. Run tracking: `useRealtimeRun<typeof
     designAgent>(activeRun?.runId, {accessToken:
     publicToken, enabled: !!activeRun, skipColumns:
     ["payload","output"]})` (type-only task import —
     client-safe). `runActive` = run set and not
     isCompleted/isFailed/isCancelled; `isBusy =
     isGenerating || runActive` — presence.thinking
     covers OTHER room users (run state is local to
     the submitter). `onComplete` pushes the final
     assistant message to `ai-chat` (reuses latest
     `ai-status-feed` text when it's the terminal
     "Done…/failed" message — synced via
     `statusTextRef` — else `isSuccess` fallback)
     then `setActiveRun(null)`. onComplete (not an
     effect) avoids react-hooks/set-state-in-effect.
  5. UI recolor to spec: user bubbles `bg-success
     text-base` (green + dark text, mine right /
     others left), assistant `bg-elevated
     text-copy-primary`; meta line `text-base/60` on
     green / `text-copy-muted` on dark. Send button
     `bg-success text-base` (disabled → built-in
     `disabled:opacity-50`), Loader2 while `isBusy`.
     Status strip: `mx-3 mt-3 rounded-md bg-elevated
     text-success` compact bar with spinner +
     latest `ai-status-feed` text, rendered ONLY
     while `isBusy` (replaces spec-24's always-on
     status row).
  Verified: `npm run build` + `npm run lint` pass.

- `context/feature-specs/25-sidebar-chat-feed.md` —
  1. `types/tasks.ts`: `AI_CHAT_FEED_ID` ("ai-chat")
     + `aiChatMessageSchema` (zod `{sender, role:
     "user"|"assistant", content, timestamp:number}`).
  2. `liveblocks.config.ts`: `FeedMessageData` now
     `AiStatusMessage | AiChatMessage` — one global
     data type for all feeds; per-feed validation
     does the narrowing.
  3. `liveblocks-auth` route: feed ensure looped
     over `[AI_STATUS_FEED_ID, AI_CHAT_FEED_ID]`
     (same getFeed→createFeed best-effort pattern).
  4. `ai-sidebar.tsx`: local preview `messages`
     state + canned ack REMOVED. `useFeedMessages`
     twice — `AI_STATUS_FEED_ID` (status row,
     unchanged) and `AI_CHAT_FEED_ID` (chat list).
     Each chat message `safeParse`d via
     `aiChatMessageSchema` before render (invalid
     dropped); bubbles keep existing styling —
     mine `sender === myName` (`useSelf(me =>
     me.info.name)`, `useSelf` selector → null
     until connected) right/brand, others
     left/elevated; meta line `sender · HH:MM`
     inside every bubble. `useCreateFeedMessage`
     → send writes `{sender, role:"user", content,
     timestamp: Date.now()}` to `ai-chat`; awaits
     then clears draft on success; `sendError`
     shows small `text-error` line under the input,
     cleared on next keystroke or successful send;
     `sending` state guards double-submits (button
     disabled while sending or `isGenerating`).
     Empty state + starter chips unchanged.
  Verified: `npm run build` + `npm run lint` pass.

- `context/feature-specs/24-ai-presence-state.md` —
  1. `types/tasks.ts` (new): `AI_STATUS_FEED_ID`
     ("ai-status-feed"), `aiStatusMessageSchema`
     (zod object, optional `text`), `AiStatusMessage`.
     Kept generic — unknown keys stripped, so future
     design/spec writers can extend the payload.
  2. `liveblocks.config.ts`: `FeedMessageData:
     AiStatusMessage` added to the `Liveblocks`
     interface (types `useFeedMessages`/`createFeedMessage`).
  3. `components/editor/room-shell.tsx` (new):
     `RoomErrorBoundary`+`RoomError` (moved from
     canvas.tsx) wrapping `LiveblocksProvider` +
     `RoomProvider` (`initialPresence {cursor:null,
     thinking:false}`). `EditorShell` renders
     `<main>` + `AiSidebar` inside `RoomShell` when
     `activeProject` — the sidebar lived in the
     layout, outside `RoomProvider`, so feed/presence
     hooks had no room context. `canvas.tsx` now only
     holds `ClientSideSuspense` → `CanvasFlow`
     (providers gone, same room id — project id =
     room id).
  4. `app/api/liveblocks-auth/route.ts`: after
     `getOrCreateRoom`, `getFeed` → `createFeed`
     ensures `ai-status-feed` exists per join
     (best-effort — failures swallowed, auth never
     blocked).
  5. `trigger/design-agent.ts`: `broadcast` now
     `Promise.all` of `broadcastEvent` (canvas chip
     unchanged) + `createFeedMessage` `{text:
     message}` to `ai-status-feed`; feed ensured at
     task start after `getOrCreateRoom`.
  6. `ai-sidebar.tsx`: `useFeedMessages(AI_STATUS_FEED_ID)`
     → last message → `aiStatusMessageSchema.safeParse`
     (unvalidated data never rendered). `useOthers`
     `.some(o => o.presence.thinking)` → shared
     `isGenerating` for everyone in the room. Status
     row above input (Loader2 while generating, Bot
     otherwise; `text` or "Phantom AI is working…"
     fallback — latest message only, no history).
     `Textarea disabled` + send Button `disabled` with
     Loader2 swap while generating; tabs/close/specs
     stay usable.
  7. `canvas-presence.tsx`: `Loader2 size-2.5
     animate-spin` inside the cursor name badge when
     `other.presence.thinking` (badge now inline-flex);
     hidden when false/missing.
  8. `eslint.config.mjs`: `.trigger/**` added to
     `globalIgnores` — dev-worker build bundles in
     `.trigger/tmp` were being linted (100+ false
     errors). Real-source lint is clean except
     pre-existing `ctx` warning in `trigger/example.ts`.
  Verified: `npm run build` + `npm run lint` pass.

- `context/feature-specs/23-design-agent-logic.md` —
  1. `trigger/design-agent.ts`: `generateObject`
     (Gemini `gemini-3.8-flash` via `createGoogle`,
     `GOOGLE_AI_API_KEY ?? GEMINI_API_KEY`; also added
     to `.env` — dev worker reads `.env` not
     `.env.local`) → zod discriminated-union plan of
     canvas actions (add/move/resize/update/delete
     node, add/delete edge). NOTE: Gemini rejects
     numeric min/max/int + array caps ("too many
     states") — schema stays plain; `planOperations`
     enforces limits (≤50 actions, ≤20 new nodes,
     shape/color clamp to `NODE_SHAPES`/`NODE_COLORS`,
     size clamp 64×48–640), resolves `ref`→new ids,
     dedupes edges, cascades node deletes to attached
     edges, auto-grids unpositioned nodes right of
     existing bounds (300×180 spacing). Snapshot via
     read-only `mutateFlow` (`@liveblocks/react-flow/node`,
     `client: liveblocks`, storageKey "flow"); all ops
     applied in ONE `mutateFlow` call — the package's
     own server mutation util. `getOrCreateRoom` first
     (unopened rooms exist). Presence: `setPresence`
     userId `phantom-ai` + userInfo (name/color),
     `{cursor, thinking, status}` + ttl 120s, cursor
     moves per-op during apply; cleared at end
     (thinking:false, ttl 2s — auto-expires). Status
     feed: `broadcastEvent` `{type:"design-agent",
     status, message}` at start/processing/applying/
     complete/error; `metadata.set` stage+result.
     Errors: catch → error broadcast + presence clear
     → rethrow (retries intact).
  2. `liveblocks.config.ts`: `Presence.status?`,
     `RoomEvent` design-agent union.
  3. `components/editor/canvas-agent-status.tsx`
     (new): `useEventListener` chip (Panel top-left,
     Bot + message + Loader2 spin while working,
     CircleCheck/CircleAlert terminal, 6s auto-hide);
     mounted in `canvas-flow.tsx`.
  4. `canvas-presence.tsx`: `presence.status` text in
     cursor name badge; `animate-ping` `bg-accent-ai`
     dot on avatar when `presence.thinking`
     (overflow-visible + inner overflow-hidden wrap).
  5. `zod@4.6.7` added to deps (was transitive-only).
  Verified: CLI trigger → dev worker → COMPLETED
  (5 nodes + 6 edges in `flow` storage — canvasNode/
  canvasEdge shape, palette colors, labeled directed
  edges). First attempt failed on Gemini schema
  bounds → fixed (plain schema). `npm run build`
  passes.

- `context/feature-specs/22-design-agent-api.md` —
  backend wiring for design generation via Trigger.dev:
  `POST /api/ai/design` triggers the `design-agent`
  task and stores a `TaskRun`; `POST /api/ai/design/token`
  verifies run ownership and returns a run-scoped public
  token; `trigger/design-agent.ts` echoes its input.
  No AI calls, node/edge generation, or canvas updates.
  COMPLETE — awaiting next spec.

## Completed

- `context/feature-specs/22-design-agent-api.md` —
  1. `prisma/models/task-run.prisma`: `TaskRun`
     (`id`, `runId` unique, `projectId`, `userId`,
     `createdAt`; `@@index([runId])`,
     `@@index([userId, projectId])`). Migration
     `20261216184914_add_task_run` applied.
  2. `POST /api/ai/design` (`app/api/ai/design/route.ts`):
     validates `prompt`/`roomId`/`projectId` (400),
     Clerk identity (401), owner-or-collaborator via
     `getAccessibleProject` (403); triggers
     `design-agent` with `tasks.trigger<typeof
     designAgent>` (type-only import), stores
     `TaskRun`, returns `{ runId }` (201).
  3. `POST /api/ai/design/token`
     (`app/api/ai/design/token/route.ts`): validates
     `runId` (400), Clerk auth (401), `TaskRun` must
     exist and belong to the caller (else 404); returns
     `{ token }` from `auth.createPublicToken` scoped to
     `read.runs: [runId]`.
  4. `trigger/design-agent.ts`: plain `task` (id
     `design-agent`, same SDK setup as `example.ts`),
     payload `{ prompt, roomId }`, logs and echoes it.
  Verified: SDK trigger → local dev worker →
  COMPLETED with echoed output; TaskRun stored; scoped
  token reads the run (200). `npm run build` passes.
  Note: `trigger.dev dev` needs `--skip-update-check`
  while `@trigger.dev/react-hooks` is `^4.9.9` (CLI
  wants exact 4.9.9 pins).

- Trigger.dev installed — `trigger.config.ts`
  (project `proj_gykfbicafnqpxcyeteyw`, Phantom AI /
  Regulus org, `dirs: ["trigger"]`, node-24),
  `@trigger.dev/sdk` + `@trigger.dev/build` 4.9.9.
  `trigger/example.ts` scaffolded hourly scheduled
  task, hardened for manual JSON triggers via
  `new Date()` wraps. MCP server installed
  project-scope (`.mcp.json`, `.vscode/mcp.json`,
  `.gemini/settings.json`, dev-only, project ref);
  agent skills in `.agents/skills` + `.devin/skills`,
  AGENTS.md TRIGGER.DEV SKILLS block. `.env.local`:
  `TRIGGER_PROJECT_REF` set, `TRIGGER_SECRET_KEY`
  empty — create a dev API key (Trigger-only access)
  in the dashboard when app code starts calling
  `tasks.trigger()`. Verified end-to-end: CLI
  `tasks trigger` → local dev worker → COMPLETED.

- `context/current-issues.md` —
  Save button: `components/editor/save-button.tsx`
  (replaces `save-status-indicator.tsx`, deleted)
  in navbar right slot — renders only inside
  `activeProject` gate → canvas rooms only, never
  editor home. Labels: "Save" → "Saving..."
  (disabled) → "Saved"/"Error" for 2s → "Save".
  Click dispatches `CANVAS_SAVE_NOW_EVENT`;
  `use-canvas-autosave` now exposes a shared
  `save()` (latest nodes/edges via refs), listens
  for the event, and cancels the pending debounce
  so manual saves don't double-write.
  Route fixes: PUT `access:"private"`; GET uses
  blob SDK `get(url, {access:"private"})` →
  `new Response(result.stream).json()` instead of
  raw `fetch` (required — private blobs 401 on
  unauthenticated fetches).

- `context/feature-specs/21-canvas-autosave.md` —
  `@vercel/blob@2.9.0` installed; reused existing
  `Project.canvasJsonPath` (no migration needed).
  `app/api/projects/[projectId]/canvas/route.ts`:
  PUT — identity + `getAccessibleProject` + array
  validation → `put("canvas/{id}.json", json,
  {access:"public", allowOverwrite:true})` → store
  `blob.url` on `canvasJsonPath`; GET — access check
  → `canvas:null` when unset, else `fetch(url)` →
  return `{canvas}`. `hooks/use-canvas-autosave.ts`:
  1500ms debounce on nodes/edges → PUT; emits
  `CANVAS_SAVE_STATUS_EVENT` CustomEvent
  (saving/saved/error); skips mount run.
  `canvas-flow.tsx`: `projectId`/`canvasUrl` props
  threaded page→Canvas→CanvasFlow→Flow; empty-room
  load effect — one-shot (`loadAttempted`), skips
  when room has nodes/edges (checked at mount AND
  re-checked at apply time via latest refs), fetch
  GET → `room.batch` add-changes → rAF fitView.
  `save-status-indicator.tsx`: navbar right-slot
  chip (Loader2 spin/Check/CircleAlert `text-error`)
  listening for the event; mounted in
  `editor-shell.tsx` only when `activeProject`.

- `context/feature-specs/20-ai-sidebar-shell.md`
  — `ai-sidebar.tsx` built out inside existing
  shell (same `fixed top-16 right-4 bottom-4`
  slide transform; surface → `bg-base/95` +
  `shadow-xl backdrop-blur`). Header: `Bot`
  icon (accent-ai-text), "AI Workspace" /
  "Collaborate with Phantom AI", X close.
  shadcn `Tabs` — AI Architect / Specs, active
  trigger `data-[active]:bg-accent-ai
  data-[active]:text-white`. Architect tab:
  ScrollArea chat w/ empty state (Bot, copy,
  3 starter chips `bg-subtle
  text-accent-ai-text` → fill draft), user
  bubbles `ml-auto bg-accent-dim border-2
  border-brand/50`, assistant `bg-elevated
  text-accent-ai-text` (canned preview ack —
  no AI logic); input row `field-sizing-content`
  textarea min-h-72px max-h-160px, Enter send /
  Shift+Enter newline, `bg-accent-ai` send btn.
  Specs tab: `bg-accent-ai` Generate Spec btn +
  static demo card (`bg-elevated`, FileText +
  title + snippet + disabled Download).
  Spec token names mapped to real utilities:
  accent→`accent-ai`, brand-dim→`accent-dim`,
  primary/muted-text→`copy-primary`/`copy-muted`.

- `context/feature-specs/19-presence-avatars-cursor.md`
  — `liveblocks.config.ts`: `isThinking` renamed to
  `thinking` per spec; `canvas.tsx` initialPresence
  updated. `components/editor/canvas-presence.tsx`
  rendered inside `<ReactFlow>` (canvas-only, navbar
  untouched): `PresenceAvatars` at `Panel
  top-right` — `useOthers` filtered by Clerk
  `useAuth().userId` (also drops same-user second
  tabs), max-5 overlap stack (`-space-x-2`),
  next/image avatar + initials fallback tinted by
  `info.color`, `ring-2 ring-[var(--bg-base)]`, `+N`
  overflow chip, `w-px` divider + `UserButton
  avatarBox:"size-7"` only when collaborators exist.
  `LiveCursors` in `ViewportPortal` (flow coords →
  pan/zoom attached): arrow path + name badge in
  `info.color`, 120ms transform transition.
  `canvas-flow.tsx`: `useUpdateMyPresence` →
  `onMouseMove` broadcasts `screenToFlowPosition`
  cursor, `onMouseLeave` → `cursor: null`.
  NB: `useOthers()` element type resolves to
  `unknown` under the module's generics → local
  `PresenceOther` interface for avatar props.

- `context/feature-specs/18-starter-template.md`
  — `components/editor/starter-templates.ts`:
  `CanvasTemplate` type + `CANVAS_TEMPLATES`
  (microservices, CI/CD pipeline, event-driven)
  built via `templateNode`/`templateEdge`
  factories on `DEFAULT_NODE_SIZES` +
  `NODE_COLORS`; `CANVAS_TEMPLATE_EVENT`
  CustomEvent + `applyCanvasTemplate()`
  dispatcher bridges navbar (EditorShell
  subtree) → Flow (page subtree).
  `starter-templates-modal.tsx`: Dialog +
  `ScrollArea` `grid-cols-2` cards with
  lightweight SVG `TemplatePreview` (bounds
  from node positions + pad, center-to-center
  lines, per-shape fills) + Import button →
  `onImport` + `onOpenChange(false)`.
  `canvas-flow.tsx`: window listener →
  `room.batch` (single undo entry) →
  remove-all `NodeChange`/`EdgeChange` →
  `add` changes through existing Liveblocks
  sync → `requestAnimationFrame` → `fitView`.
  `editor-shell.tsx`: `LayoutTemplate`
  "Templates" button in navbar right slot +
  modal (activeProject only).

- `context/feature-specs/17-canvas-ergonomics.md`
  — `components/editor/canvas-controls.tsx`: pill
  bar at `Panel position="bottom-left"` (`nodrag
  nopan nowheel`, same `bg-surface/90`+blur as
  shape panel): Minus/Maximize/Plus →
  `zoomOut/fitView/zoomIn({duration:200})`, `w-px`
  divider, Undo2/Redo2 → `useUndo`/`useRedo` with
  `useCanUndo`/`useCanRedo` disabling (Button
  `disabled` dims). MiniMap removed.
  `hooks/use-keyboard-shortcuts.ts`: window
  `keydown` → ignores editable targets
  (INPUT/TEXTAREA/SELECT/contentEditable/IME),
  `Cmd/Ctrl+Z` undo, `+Shift+Z`/`+Y` redo,
  bare `+`/`=`/`-` zoom with 200ms animation.

- Workspace navbar no longer shows Clerk `UserButton`:
  `EditorNavbar` takes `showUserButton` (default `true`);
  `EditorShell` passes `showUserButton={!segment}`, so the
  editor home (`/editor`) keeps it and workspace routes
  (`/editor/[roomId]`) hide it. Layout unchanged.
- Drag-and-drop offset fix: `ShapeDragPayload` now carries
  `offsetX`/`offsetY` (grab point in node units, set to the
  shape's center and reused as the `setDragImage` hotspot).
  `onDrop` in `canvas-flow.tsx` converts the cursor with
  `screenToFlowPosition` (container rect + pan/zoom) and
  subtracts the offset, so the node's center lands exactly
  under the cursor instead of its top-left corner.
- Delete nodes/edges (`context/current-issues.md`):
  canvas wrapper div in `canvas-flow.tsx` (`tabIndex={-1}`)
  has an `onKeyDown` for `Delete`/`Backspace` that skips
  editable targets (`isEditableTarget`, now exported from
  `use-keyboard-shortcuts.ts`), collects `selected` nodes
  from `useNodes()` and `selected` edges (plus edges
  attached to deleted nodes) from `useEdges()`, and removes
  them via Liveblocks `onDelete`. React Flow keyboard
  deletion is disabled with `deleteKeyCode={null}`.
- Live cursors (`canvas-flow.tsx`) keep updating
  while dragging nodes/selections: `onNodeDrag` and
  `onSelectionDrag` call the same `updateCursor` as
  `onMouseMove`, since drags swallow pane mousemove.
- Connection handles (`canvas-node.tsx`) now sit
  flush on the node edge and overlap the selection
  border by 2px (`HANDLE_OVERLAP`) instead of floating
  1px+ outside it.
- `context/feature-specs/16-edge-behavior.md` —
  `canvas-node.tsx`: 4 `Handle type="source"`
  (top/right/bottom/left, any→any works under
  `ConnectionMode.Loose`), `size-1.5! bg-white!
  border-[var(--bg-base)]!`, `opacity-0` →
  `group-hover:opacity-100` via `group` wrapper.
  `components/editor/canvas-edge.tsx`: `BaseEdge`
  path via `getSmoothStepPath` (`borderRadius:8`,
  right-angle) + hand-drawn arrowhead triangle at
  `(targetX,targetY)` oriented by `targetPosition`
  (chosen over `markerEnd` so arrowhead follows
  hover/selected color — RF marker defs are static).
  `globals.css`: `.canvas-edge-path`/`.canvas-edge-arrow`
  `var(--text-muted)` rest → `--accent-primary` on
  `.react-flow__edge:hover`/`.selected` (bumped to
  `.react-flow__edge-path.canvas-edge-path` so the
  rule beats library css regardless of order).
  `canvas-flow.tsx`: `edgeTypes={canvasEdge}`;
  `onConnect` wrapped to inject `type:"canvasEdge"`
  + `interactionWidth:24` (hook's `addEdge` passes
  extra fields through; `defaultEdgeOptions` is
  bypassed in controlled mode). `EdgeEditingContext`
  (state in `Flow`) + `onEdgeDoubleClick` →
  `EdgeLabelRenderer` at `labelX/labelY` from
  `getSmoothStepPath`: `EdgeLabelInput` (mounts
  fresh per edit → `useState(initial)` seeds
  correctly; `size=draft.length+1` grows with text)
  commits on blur/Enter/Escape via `updateEdgeData`;
  saved labels render as `bg-surface` pill badges;
  selected unlabeled edge shows faint "Double-click
  to label" hint; overlay is `nodrag nopan nowheel`.

- `context/feature-specs/15-nodes-color-toolbar.md`
  — `components/editor/node-color-toolbar.tsx`:
  `NodeToolbar isVisible={selected} position=Top
  offset={8}` (canonical floating-over-node
  component); pill strip (`nodrag nopan nowheel`,
  `bg-surface/90` + backdrop-blur) with one `size-4`
  swatch per `NODE_COLORS` pair — fill bg + inner
  text-color dot; active `ring-2 ring-brand`, rest
  `ring-1 ring-subtle-border`; hover tight glow
  `hover:shadow-[0_0_6px_var(--swatch-glow)]` with
  `--swatch-glow` = text color at ~40% alpha.
  `updateNodeData(nodeId, {color: pair})` merges
  into synced node data — immediate local + remote
  UI, no server calls.

- Fix: node label textarea (`canvas-node.tsx`) now
  auto-sizes to its content (`rows={1}` + height from
  `scrollHeight`, capped at node height) so text being
  typed stays vertically centered like the static label.
- `context/feature-specs/14-node-editing.md` —
  `canvas-node.tsx`: `NodeResizer isVisible={selected}`
  min 64×48, accent lines + 6px elevated-square
  handles on `--accent-primary`; `NodeResizer` emits
  `dimensions` changes through synced `onNodesChange`.
  `shouldResize` splits behavior by `direction`
  vector: edge lines (single non-zero axis) preserve
  aspect ratio — complementary dimension derived
  from `width/height` props, origin re-centered on
  the cross axis, min-clamped — corner handles
  (both axes) resize freely.
  Double-click wrapper → `editing` state → absolute
  `pointer-events-none` centered overlay with
  `nodrag nopan nowheel pointer-events-auto` textarea
  (matches label's `inset-0 px-3` centered slot — no
  layout shift), controlled `value={data.label}` →
  `useReactFlow().updateNodeData(id,{label})` merges
  through the Liveblocks `replace` change on every
  keystroke; caret-to-end on focus; close on blur or
  Escape (`stopPropagation` so RF doesn't consume).
  `node-shape.tsx`: `editing` prop suppresses label
  span; empty label shows muted "Add label"
  placeholder; label overlay is `pointer-events-none
  select-none` so dblclick reaches the node wrapper.

- `context/feature-specs/13-node-shape.md` —
  `components/editor/node-shape.tsx` shared
  presentational shape (`{shape,color,label,
  selected}`): CSS for rectangle/pill/circle
  (`rounded-md`/`rounded-full`, inline fill+text),
  `viewBox 0 0 100 100` + `preserveAspectRatio="none"`
  SVG for diamond/hexagon/cylinder with
  `vectorEffect="non-scaling-stroke"` (cylinder =
  body path + separate rim arc); stroke via inline
  `var(--border-subtle)` rest / `var(--accent-primary)`
  selected; label in absolutely-centered overlay.
  `canvas-node.tsx` → `NodeShape` bound to `NodeProps`
  with `??` fallbacks for legacy synced nodes.
  Ghost preview in `shape-panel.tsx`: six always-
  rendered offscreen `NodeShape` divs at
  `DEFAULT_NODE_SIZES` (`fixed -left-[9999px]
  opacity-70`), `setDragImage(preview, w/2, h/2)`
  on dragstart — native preview follows cursor and
  clears on drop/cancel. Panel layout, drop logic,
  and sync unchanged.

- `context/feature-specs/12-shape-panel.md` —
  `components/editor/shape-panel.tsx`: floating pill
  toolbar (`Panel position="bottom-center"`, rounded-
  full border bg-surface/90 backdrop-blur) with 6
  draggable ghost-icon buttons (Square, Diamond,
  Circle, Pill, Database, Hexagon) writing
  `ShapeDragPayload {shape, width, height}` to
  `SHAPE_DRAG_MIME` drag data. `types/canvas.ts` adds
  `DEFAULT_NODE_SIZES` (rect 160×80, diamond 180×180,
  circle 96×96, pill 160×64, cylinder 140×96, hexagon
  160×96). `canvas-flow.tsx`: `ReactFlowProvider` →
  inner `Flow` gets `useReactFlow().screenToFlowPosition`;
  `dragover` (preventDefault + move) / `drop` reads +
  validates payload via `NODE_SHAPES`/`number` guards,
  `onNodesChange([{type:"add", item}])` a `canvasNode`
  at flow position — empty label, `DEFAULT_NODE_COLOR`,
  dragged shape, `width`/`height` from payload, id
  `${shape}-${Date.now()}-${counter}`. Basic renderer
  `components/editor/canvas-node.tsx`: bordered
  rect (bg/text from `data.color` inline), centered
  truncated label; shape-specific SVGs deferred.

- Fix: `/api/liveblocks-auth` returned 500 (Liveblocks
  422 "Must update at least one field") because
  `upsertRoom` was called with `update: {}`. Now uses
  `getOrCreateRoom(roomId, { defaultAccesses: [] })`.
- `context/feature-specs/11-base-canvas.md` —
  `app/editor/[roomId]/page.tsx` stays server-side;
  placeholder replaced by `components/editor/canvas.tsx`
  (client): `CanvasErrorBoundary` (class → WifiOff
  fallback + Reload) → `LiveblocksProvider
  authEndpoint="/api/liveblocks-auth"` →
  `RoomProvider id={roomId}` `initialPresence
  {cursor:null, isThinking:false}` →
  `ClientSideSuspense` (LoaderCircle fallback) →
  `components/editor/canvas-flow.tsx`:
  `useLiveblocksFlow<CanvasNode,CanvasEdge>
  ({suspense:true, nodes/edges initial:[]})` →
  synced nodes/edges/onNodesChange/onEdgesChange/
  onConnect/onDelete into `ReactFlow` with
  `ConnectionMode.Loose`, `fitView`,
  `colorMode="dark"`, `MiniMap` (CSS-var colors),
  `Background` Dots; `@xyflow/react/dist/style.css`
  imported in the flow file. `types/canvas.ts` —
  `NODE_SHAPES` (6), `NODE_COLORS` (8 fill/text
  pairs per ui-context), `DEFAULT_NODE_COLOR`,
  `CanvasNodeData {label,color,shape}` →
  `CanvasNode`/`CanvasEdge` ("canvasNode"/"canvasEdge").
  No controls, custom renderers, persistence, or AI.

- `context/feature-specs/10-liveblocks-setup.md` —
  `liveblocks.config.ts` (root) declares global
  `Liveblocks` interface: `Presence { cursor: {x,y}
  | null, isThinking }`, `UserMeta { id, info {
  name, avatar, color } }` (v3 declaration-merging,
  no createRoomContext needed). `lib/liveblocks.ts` —
  `getLiveblocks()` lazy `globalThis` singleton
  (must not evaluate at module scope: page-data
  collection imports it during build and the secret
  env isn't set) + `getUserColor(userId)` stable
  hash → 8-color palette (canvas text colors).
  `app/api/liveblocks-auth/route.ts` POST:
  `getCurrentIdentity` → 401, `{room}` body → 400,
  `getAccessibleProject` → 403; `upsertRoom` with
  `create: { defaultAccesses: [] }` (private room,
  create-only-if-needed, no-op on existing);
  `prepareSession(userId, { userInfo: {name ←
  fullName/username/email, avatar ← imageUrl,
  color ← getUserColor} })` + `allow(roomId,
  ["*:write"])` + `authorize()` → passthrough
  `{status, body}`. Project id = room id.
  Installed `@liveblocks/node@^3.25.2` — spec said
  all packages installed but the server SDK was
  missing (client/react/react-flow/react-ui only).

- `context/feature-specs/09-share-dialog.md` —
  `app/api/projects/[projectId]/collaborators/route.ts`
  (GET list for owner-or-collaborator via
  `getAccessibleProject` → 404; POST invite — owner
  only, email trimmed/lowercased, 400 invalid, 400
  self-invite, 403 non-owner, 409 duplicate, 201
  enriched row) and `.../[collaboratorId]/route.ts`
  (DELETE — owner only, row must belong to project,
  204). `lib/collaborators.ts` returns
  `MemberView { id, email, name, imageUrl, role }`:
  `listProjectMembers` resolves the owner via
  `clerk.users.getUser(ownerId)` and prepends it
  (`role:"owner"`, fallback "Project owner"), then
  `enrichCollaborators` batch-lookups emails via
  `clerk.users.getUserList({emailAddress})` (exact
  lowercase match against `emailAddresses`; fallback
  email-only on miss or Clerk failure).
  `components/editor/share-dialog.tsx` — copy-link row
  (origin computed at render + `suppressHydrationWarning`,
  `Copied!` for 2s via `window.setTimeout` ref), owner-
  only invite form, "People with access" list (28px
  `next/image` avatar via `img.clerk.com`
  remotePatterns, else initial fallback; owner row
  shows an "Owner" pill instead of remove; Trash2
  remove for collaborators when owner), ScrollArea
  capped, server error text.
  `hooks/use-project-members.ts` fetches `{ members }`
  when `open`, derived `loading` (no sync setState in
  effects — react-hooks lint), invite/remove mutate
  local list.
  `EditorShell` derives `isOwner` from `useAuth` +
  `activeProject.ownerId`, wires Share → dialog for
  both roles (collaborators get read-only). Identity
  email lowercased in `getCurrentIdentity`. No local
  user table.

- Sidebar project navigation (`project-sidebar.tsx`):
  each `ProjectItem` name+dot area is now a
  `next/link` to `/editor/[id]` (native pointer
  cursor, `aria-current` moved onto the link), with
  rename/delete buttons kept as siblings — no nested
  interactives. `useSelectedLayoutSegment` in
  `EditorShell` picks up the new room instantly, so
  navbar name/actions and the active highlight update
  without refresh. Selecting a project closes the
  sidebar on mobile only (`max-width: 767px`
  matchMedia) so the scrim+overlay don't cover the
  workspace; desktop stays open for quick switching.

- Stale layout fix (`use-project-actions.ts`): shared
  `app/editor/layout.tsx` isn't refetched on
  `router.push` (partial rendering reuses its RSC
  output), so a newly created project was missing from
  the navbar/sidebar until manual reload. `submit` now
  calls `router.refresh()` before `router.push()` on
  create — and before navigating to `/editor` after
  deleting the active project — invalidating the router
  cache so the next navigation refetches the layout
  with fresh project lists.

- `context/feature-specs/08-editor-workspace-shell.md` —
  `app/editor/[roomId]/page.tsx` (server,
  `instant = false`) awaits `params`, redirects
  unauthenticated → `/sign-in`, resolves the project
  via `lib/project-access.ts` (`getCurrentIdentity` →
  Clerk userId + primary email; `getAccessibleProject`
  → owner match or `ProjectCollaborator` email match,
  null for missing/unauthorized) and renders
  `components/editor/access-denied.tsx` (centered Lock
  icon + message + link back to `/editor`) when null.
  `app/editor/layout.tsx` now reuses
  `getCurrentIdentity`. `EditorShell` reads the child
  segment via `useSelectedLayoutSegment` — on room
  routes it fills navbar `center`/`right` (project
  name, Share button, PanelRight AI toggle), mounts
  `components/editor/ai-sidebar.tsx` (right slide-over
  placeholder, open by default), and passes
  `activeProjectId` to `ProjectSidebar` (active row:
  `bg-subtle` + `bg-brand` dot + `aria-current`).
  Page body is a `bg-base` canvas placeholder with
  the project name + coming-soon message. No canvas,
  Liveblocks, AI chat, or share behavior yet.

- `context/feature-specs/07-wire-editor-home.md` —
  `lib/projects.ts` (listOwnedProjects +
  listSharedProjects by collaborator email) is the
  data helper; `app/editor/layout.tsx` (server,
  `instant = false`) fetches both lists via auth +
  currentUser email and passes them through
  `EditorShell` → `ProjectSidebar` props — no client
  fetch on load. `hooks/use-project-actions.ts`
  supersedes `use-project-dialogs` (deleted, along
  with `lib/mock-projects.ts`): dialog/name/error/
  loading state + real mutations — POST with
  client-generated `roomId = slug-suffix` as the
  project `id` (kept aligned with the future
  Liveblocks room), navigates to `/editor/[id]`;
  PATCH then `router.refresh()`; DELETE redirects to
  `/editor` when the deleted project is the active
  workspace else refresh. POST API extended to
  accept optional `id`; GET reuses the helper.
  Create dialog previews the Room ID.

- `context/feature-specs/06-project-apis.md` —
  `app/api/projects/route.ts` (GET list ordered
  desc by createdAt; POST create, name defaults to
  "Untitled Project", cuid ids from schema) and
  `app/api/projects/[projectId]/route.ts` (PATCH
  rename, DELETE 204). `auth()` supplies ownerId;
  401 unauthenticated, 404 missing project, 403
  non-owner mutation, 400 empty name. `RouteContext`
  typed params; backend only, no UI wiring.

- `context/feature-specs/05-prisma.md` —
  `prisma/models/project.prisma` holds
  generator + datasource + `Project` (cuid id,
  ownerId→Clerk, name, description?, status
  DRAFT/ARCHIVED default DRAFT, canvasJsonPath?,
  timestamps, @@index ownerId + createdAt) and
  `ProjectCollaborator` (cascade delete, email,
  createdAt, @@unique projectId+email, @@index email
  + projectId/createdAt). `prisma.config.ts` loads
  `.env.local` via dotenv + points schema at
  `prisma/models`. `lib/prisma.ts` cached
  `globalThis` singleton branches: `prisma+postgres://`
  → `accelerateUrl`, else `PrismaPg` adapter.
  Migration `init` applied to db.prisma.io; client
  generated to `generated/prisma` (gitignored).
  Removed scaffold `prisma/schema.prisma` +
  `prisma7.config.ts` (dup datasource, wrong env
  file).

- Slug/name validation: `use-project-dialogs` now
  exposes `error` + derived `slug`; create/rename
  `submit` blocks empty names (sets error, doesn't
  close), submit buttons disable while
  `loading || !name.trim()`, inputs get
  `aria-invalid` + `text-error` message; typing or
  reopening clears the error. Delete unaffected.
- Slug preview fallback fix (`lib/slug.ts`): names
  with zero slug-safe chars now produce a
  deterministic `project-<hash>` slug instead of the
  misleading `my-project` placeholder; also strips
  diacritics (Café→cafe). Empty input still falls
  back to the `my-project` placeholder.
- Input text color fix: generated `Input` has no
  text-color class → added base-layer rule
  `input,textarea,select { color: var(--text-primary) }`
  in `globals.css` + explicit `text-copy-primary` on
  dialog Inputs in `project-dialogs.tsx`.
- Sidebar tabs full-width fix: `TabsList` gets
  `w-auto` (overrides generated `w-fit`) so the
  My Projects/Shared group stretches edge to edge
  within the panel margins; `flex-1` triggers split
  it evenly.
- Dialog title color fix: all three `DialogTitle`s in
  `project-dialogs.tsx` get explicit
  `text-copy-primary` (#f0f0f4) instead of relying on
  inherited `text-popover-foreground`.
- Editor home centering fix: `editor-shell.tsx` root
  uses `h-dvh` (definite viewport height) so
  `main flex-1` gets a resolvable height and
  `EditorHome`'s `h-full` + items/justify-center
  truly centers all elements vertically/horizontally.
- `context/feature-specs/04-project-dialogs.md` —
  `components/editor/editor-home.tsx` (centered
  heading/desc/New Project → Create dialog) mounted
  at `/editor`. `hooks/use-project-dialogs.ts` owns
  dialog+form+loading state (instantiated per trigger
  site: home + sidebar). `components/editor/
  project-dialogs.tsx` renders Create (name input +
  live `lib/slug.ts` slugify preview), Rename
  (prefilled, autofocus, Enter submits, name in
  description), Delete (destructive confirm, no
  input). Sidebar lists mock projects from
  `lib/mock-projects.ts` — owned rows get hover/tap
  Pencil+Trash2 actions, shared rows get none; mobile
  adds z-30 scrim that closes on tap. No
  API/persistence.
- Auth left panel polish (`app/(auth)/layout.tsx`):
  larger Geist Sans type scale (4xl headline, lg
  tagline, lg/base feature title + description),
  content block centered in the panel, compact brand
  logo at top and static copyright at bottom.
  Feature list stays text-only per spec 03.
- Auth form scaled 15% (`lib/auth-appearance.ts`,
  passed as `appearance` to `SignIn`/`SignUp`): Clerk
  `fontSize` 0.8125→0.934375rem, `spacing` 1→1.15rem,
  `cardBox` width 25→28.75rem. Scoped to auth pages
  so `UserButton` menus keep default sizing.
- `context/feature-specs/03-auth.md` — Clerk wired
  end to end: `ClerkProvider` (bundled `@clerk/ui` +
  `dark` theme + CSS-var overrides) in root layout;
  `app/(auth)/` two-panel sign-in/sign-up pages;
  `proxy.ts` protects all routes except the public
  auth paths from env vars; `/` redirects authed →
  `/editor`, unauthed → `/sign-in`; `UserButton` in
  editor navbar right section. Editor mount
  (`editor-shell` + `app/editor/*`) restored as the
  post-auth destination. `instant = false` on `/`;
  Suspense around Clerk components for prerendering.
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

- None.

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
- Clerk v7: `ClerkProvider` takes `ui` (bundled UI
  from `@clerk/ui`) + `appearance.theme/variables`;
  route protection lives in root `proxy.ts` via
  `clerkMiddleware` + `createRouteMatcher` (Next 16
  renamed middleware → proxy).
- `cacheComponents: true`: pages touching runtime data
  (auth(), usePathname in Clerk components) need
  `instant = false` (blocking route) or a `<Suspense>`
  boundary — otherwise prerender fails at build.
- Prisma 7: `url` is REMOVED from schema datasource —
  connection strings live in `prisma.config.ts`
  (`datasource.url`) for migrate and in
  `new PrismaClient({adapter|accelerateUrl})` for
  runtime. `.env` is not auto-loaded — config must
  `dotenv.config({path:".env.local"})`. `prisma-client`
  generator outputs TS into the repo (ours:
  `generated/prisma`, gitignored).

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
