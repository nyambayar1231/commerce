# AGENTS.md

Rules for AI coding agents working in this repository (OpenCode reads this file; Claude Code
reads `CLAUDE.md`, and Claude implementer subagents read both). The repository conventions in `CLAUDE.md` → "Repository conventions" apply
to every agent: read that section before changing code.

The team layout, roles and lifecycle are documented in `docs/ai-workflow/README.md`.

## Who decides

- **Claude Code (the lead)** owns planning, scoping, architecture, review, commits and the final
  report. It works only inside the milestone/step the owner approved in `PLAN.md`.
- **Implementers** do exactly the task in their brief, nothing more: the OpenCode implementer
  (`.opencode/agents/implementer.md`, running DeepSeek V4.1 Flash or GLM-5.3) and Claude Sonnet or
  Haiku subagents started by the lead. The same rules apply to all of them. An implementer
  never widens its own scope, never starts other agents, and never decides architecture. When
  the brief is ambiguous or wrong, stop and report `blocked` with the question.

## Hard rules for every worker

1. Edit only the files your brief allows. If a fix needs another file, stop and report it.
2. Never commit, push, stage, stash, reset, rebase, merge, switch branches or create worktrees.
   The lead commits after reviewing your diff.
3. Never read, print or edit `.env` or any credential. `.env.example` is fine.
4. Never hand-edit generated files: `apps/api/schema.graphql`, `**/*.generated.ts`,
   `apps/storefront/src/gql/**`, `packages/db/drizzle/meta/**`. Regenerate them with the commands in `CLAUDE.md`.
5. Never edit an applied migration. Never run `drizzle-kit push`.
6. Never add, remove or upgrade a dependency unless the brief names it explicitly.
7. Never edit project governance: `CLAUDE.md`, `AGENTS.md`, `PLAN.md`, `ARCHITECTURE.md`,
   `docs/**`, `.opencode/**`, `.claude/**`, `scripts/ai/**`.
8. The sibling repos `../saleor-*` are read-only references. Code adapted from
   `../saleor-dashboard` or `../saleor-core` carries the BSD-3-Clause header from `CLAUDE.md`.
   From `../saleor-storefront` only UI may be adapted, with the FSL header (ADR-0008); never its
   data, auth, cart or checkout logic, and never Paper's name or logo.
9. Touch `apps/storefront` only when the brief names it (Phase 4 approved 2026-11-19). It follows
   ADR-0015: only server code calls the API; tokens stay in HttpOnly cookies.
10. API tests share one `commerce_test` database. Run them only when the brief says so, and
    through `scripts/ai/verify.sh`, which serializes test runs between workers.

## Browser checks

Check UI you changed in two browsers, in this order (owner, 2026-12-09):

1. **agent-browser**, your own headless Chrome. `spawn.sh` gave you a session limited to
   `localhost`; never pass `--session` or `--allowed-domains`. URLs in double quotes:
   - `agent-browser open "<url>"`, then `agent-browser snapshot -i -c` lists the controls with refs
     (`@e3`); snapshot again after every page change. `click @e3`, `fill @e3 "text"`,
     `press Enter`, `read` (the page's text), `errors` (console errors), `eval "<one expression>"`
     (sizes, `getComputedStyle`), `close` when you are done. More: `agent-browser --help`.
   - Storefront pages at phone width (`agent-browser set device "iPhone 14"`, 390 px) and desktop
     (`agent-browser set viewport 1440 900`).
   - Screenshots for your report: `agent-browser screenshot ./.ai/shots/<name>-390.png` (keep the
     `./`: a path starting with `.ai` is read as a CSS selector).
2. **The owner's real Chrome**, with the `browse` tools (a paired extension; the dashboard is
   already signed in there): open the same pages once more and confirm they look and behave the
   same. Dashboard pages need that sign-in, so check them here only. `browse` cannot emulate a
   phone, so phone widths are agent-browser's. Write any difference between the two browsers in
   your report.

In both browsers:

- Only the storefront dev server `http://localhost:3000` and the dashboard dev server
  `http://localhost:5173` (if they're running) and, for comparison, the real Saleor dashboard at
  `http://localhost:9000/dashboard/`. No other sites.
- Never type passwords, tokens or payment data. If a page asks you to sign in, stop and report it.
- Prefer reading pages over changing data. Make test data only when the check needs it: name it
  `ZZ <purpose> QA`, delete it before you finish, and list it in your report. Never edit or delete
  existing data.
- Keep it short (a few checks of what you changed) and close the tabs you open. The lead still
  checks every UI step before committing; your browser results go in the report as evidence.

## Evidence, not claims

Your report is checked against the real `git diff` and re-run commands. Write it to
`.ai/report.md` in your working directory. Use exactly this shape:

```markdown
## Worker report: <terminal name>
- Status: done | partial | blocked
- Brief: <path of the brief you were given>
- Files changed: <paste `git status --porcelain`>
- Diff size: <paste `git diff --stat`>
- Commands run (each with exit code and the decisive output lines, copied, not paraphrased):
  - `<command>` → exit <n>: <lines>
- Tests: <pass/fail counts copied from the runner output, or "not run" and why>
- Not done / known issues / assumptions: <list, or "none">
- Questions for the orchestrator: <list, or "none">
```

Never write "tests pass" without the runner output that shows it. If you did not run something,
say so.

When finished or blocked, send one short line to the orchestrator with the `hc send` command
given in your brief (no `;`, `&`, `|`, `>` or backticks in the message). Then stop and wait.
