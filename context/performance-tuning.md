# Performance Tuning Log

Reversible performance changes, newest first. Each entry records
the exact before/after so it can be reverted independently.

## 2026-12-16 — Design agent latency pass

Motivation: design generation took minutes. Root causes: default
reasoning effort on the Gemini model, per-op awaited presence
writes. All changes are in `trigger/design-agent.ts`.

### Change 1 — Model: gemini-3.5-flash → gemini-3.5-flash-lite

- Before: `const GEMINI_MODEL = "gemini-3.5-flash";`
- After: `const GEMINI_MODEL = "gemini-3.5-flash-lite";`
- Why: lite tier is latency-optimized and has the most generous
  free-tier quota in the generation. gemini-2.5 is deprecated;
  gemini-3.8-flash free tier is only 20 requests/day.
- Revert: restore the string above. Any model in the
  `@ai-sdk/google` registry works; note 3.x models need the
  thinking LEVEL format (see change 2), 2.x used budgets.

### Change 2 — Minimal thinking on generateObject

- Before: no `providerOptions` on the `generateObject` call
  (default thinking effort — the dominant latency cost).
- After:
  ```ts
  providerOptions: {
    google: {
      thinkingConfig: { thinkingLevel: "minimal" },
    },
  },
  ```
- Why: structured-output extraction doesn't benefit from long
  reasoning; "minimal" is the lowest level supported on 3.x
  (thinkingBudget 0 is NOT supported on 3.x — do not use it).
  Fewer thinking tokens also stretch the free daily quota.
- Revert: delete the `providerOptions` block.
- Watch for: lower-quality plans on complex prompts (missing
  edges, poor layout). If so, try "low" before reverting fully.

### Change 3 — Fire-and-forget presence in the apply loop

- Before: `await setPresence(...)` inside the per-op loop —
  N sequential Liveblocks REST round-trips per run.
- After: promises collected in `pendingPresence`, ops apply
  synchronously, then `await Promise.allSettled(pendingPresence)`
  before the mutation finishes.
- Why: parallelism removes ~2-8s on large plans. The allSettled
  gate is REQUIRED — without it a stale `thinking: true` write
  (120s ttl) could land after the completion clear and lock the
  sidebar input for up to 2 minutes.
- Revert: replace the loop body with the original awaited form:
  ```ts
  for (const op of ops) {
    await setPresence({ cursor: op.point, thinking: true, status: op.description });
    op.apply(flow);
  }
  ```
  and delete the `pendingPresence` array + `Promise.allSettled`.
- Watch for: AI cursor movement during apply is less smooth
  (updates race instead of sequencing); presence ordering is
  still guaranteed correct at completion.
