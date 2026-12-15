# Progress Tracker

Update this file after every meaningful implementation
change, make sure you index and number each meaningful change.

for current phase, use the current feature spec as reference.

for current goal, give a description of what needs to be done.

## Current Phase

- In progress

## Current Goal

- current-issues.md fixes — COMPLETE.
  Awaiting next spec.

## Completed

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
