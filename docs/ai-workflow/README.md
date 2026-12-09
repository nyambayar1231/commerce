# AI workflow

How this repo is developed with **Claude Code** (lead and reviewer) + **implementers** (the
OpenCode Go implementer agent on DeepSeek or GLM, and Claude Sonnet/Haiku subagents) + **Herdr**
(persistent agent terminals). The per-task procedure the lead follows is
in [`orchestrator.md`](orchestrator.md); the implementer's rules are in
[`/AGENTS.md`](../../AGENTS.md).

Built and verified with Herdr core `hc` 0.1.18, OpenCode 2.2.6 and Claude Code (Opus 5.5).

## The team

| Role | Runs on | Started with | Gets |
|---|---|---|---|
| **Lead** | Claude Code (Opus), your session | `scripts/ai/start.sh` | Architecture, ADRs, dependencies, briefs, reading every diff, `verify.sh`, commits, reports |
| **Implementer: DeepSeek** | OpenCode Go, `OC_MODEL_IMPLEMENT` (DeepSeek V4.1 Flash) | `spawn.sh <name> <brief>` | API, DB, dashboard (wrote M1–M14; the cheapest) |
| **Implementer: GLM** | OpenCode Go, `OC_MODEL_UI` (GLM-5.3) | `spawn.sh <name> <brief> --model ui` | Storefront UI adapted from Paper (pages, components) |
| **Implementer: Sonnet** | Claude Code subagent (`model: sonnet`, worktree) | the lead's Agent tool | Security- and state-critical code: scaffolds and conventions, sessions/auth, cart, checkout, e2e, deploy |
| **Implementer: Haiku** | Claude Code subagent (`model: haiku`, worktree) | the lead's Agent tool | Mechanical, fully specified work: message catalogs, translation drafts, SEO files, license headers |
| **Researcher** | OpenCode Go, DeepSeek V4.1 Flash (`.opencode/agents/researcher.md`) | `spawn.sh <name> <brief> --role researcher --cwd .` | One research question per brief (template `prompts/research.md`); reads public web pages, and with full `browse` access in the owner's Chrome (owner, 2026-12-08; no purchases, posts or personal data); writes only `.ai/research/` |
| **Tester** | OpenCode Go, DeepSeek V4.1 Flash (`.opencode/agents/tester.md`) | `spawn.sh <name> <brief> --role tester --cwd .` | Walks the QA environment in the browser (below) |

**Storefront redesign (PLAN M17, owner 2026-11-27):** the lead is also design director: direction,
design system (`docs/design/`), specs and the visual review of every screenshot. DeepSeek V4.1
Flash builds the storefront UI too, because it costs far less than GLM-5.3 on OpenCode Go
(monthly limit $100 vs. $200, about 43,300 vs. 2,640 requests per 5 hours, Go docs 2026-11-27);
GLM-5.3 is the first escalation.

All implementers follow the same `AGENTS.md` and the same brief template, and the lead treats their
work the same way: it reads the real diff and runs the checks itself. Owner decision 2026-11-19
(PLAN "Storefront programme"), which replaced the single-implementer team of 2026-11-09.

- **Escalation:** a brief that fails review twice moves up a tier (Haiku → GLM → Sonnet;
  DeepSeek → Sonnet).
- **Budgets:** if OpenCode Go runs out of funds, its briefs go to Sonnet, then to the lead. Limits
  are never raised (organization rule).
- **Parallelism:** at most two implementers at a time, each in its own worktree, with file lists
  that don't overlap.

History: a larger team (researchers, separate backend/dashboard implementers, test/debug, two
OpenCode reviewers, a browser tester, two Opus review subagents) ran until 2026-11-09. Several
OpenCode runs per step used up the OpenCode Go balance, so the owner reduced it to this pair.

Claude subagents have no OpenCode rules: their guardrails are their brief, `AGENTS.md`, a
separate worktree and the lead's diff check (`orchestrator.md` step 4).

The OpenCode implementer is guardrailed by OpenCode permission rules, not only by its prompt: no commits,
pushes, staging, resets or branch switches; no `.env`; no edits to governance or generated files; no browser tools; dependency changes stop for the owner (`ask`).

## One-time setup (manual, by you)

1. **OpenCode Go login:** `opencode auth list` shows `OpenCode Go … stored`
   (otherwise `opencode auth login`).
2. **Model:** `cp .opencode/team.env.example .opencode/team.env` and set
   `OC_MODEL_IMPLEMENT=opencode-go/deepseek-v4.1-flash` and `OC_MODEL_UI=opencode-go/glm-5.3`
   (gitignored; `scripts/ai/models.sh` lists models).
3. **Herdr** app running (`hc server status` prints JSON).
4. `scripts/ai/doctor.sh --live` ends with `all required checks passed` (`--live` also proves the
   model answers, i.e. the account has funds).

## Daily use

```sh
scripts/ai/start.sh                 # Claude Code as tab "lead" in Herdr (or --headless)
```

Tell the lead: *"Follow docs/ai-workflow/orchestrator.md for PLAN step M1.1.3."* Watch or steer:

```sh
scripts/ai/status.sh                # the implementer and worktrees
hc attach <name>                    # take over its terminal; Ctrl+\ detaches
hc send <name> "Focus on X"         # steer it
scripts/ai/stop.sh <name>           # end it (worktrees are kept)
```

| Script | What it does |
|---|---|
| `scripts/ai/doctor.sh [--live]` | Tools, Herdr core, OpenCode Go auth, the model, the implementer's rules, settings JSON, script syntax, gitignore |
| `scripts/ai/models.sh [--all]` | Available OpenCode Go models and the current choice |
| `scripts/ai/worktree.sh add <name>` | Isolated worktree `../commerce-wt/<name>` (branch `ai/<name>`, `.env` from `.env.example`, `pnpm install`) |
| `scripts/ai/spawn.sh <name> <brief.md> [--cwd d]` | Starts the implementer in a Herdr terminal and delivers the brief; refuses if the agent doesn't load or another implementer works in the same folder |
| `scripts/ai/collect.sh <name> [--cwd d]` | `.ai/evidence/<name>-<time>.md`: commits, status, full diff, new files, then the worker's report |
| `scripts/ai/verify.sh [--quick] [--build] [--dir d]` | lint, typecheck, tests (serialized on the shared test DB), schema/codegen drift, optional build |
| `scripts/ai/stop.sh <name>\|--all` | Ends implementers this setup started; never other terminals |
| `scripts/ai/shots.sh <out> <url>… [--full]` | Screenshots at 390 and 1440 px with the e2e Playwright (headless, signed out), for design review |

Runtime files live in `.ai/` (gitignored): `briefs/`, `evidence/`, the worker's `.ai/report.md`.

## Browser QA (tester agent)

A local copy of the whole shop and an OpenCode **tester** agent (`--role tester`, DeepSeek) that
walks the customer and staff journeys in the browser and reports; the lead reviews the report and
re-checks every failure. How to run it: [testing.md](testing.md); the journeys:
[test-plan.md](test-plan.md). Owner request, 2026-11-27.

## Browser checks

The implementer may check its own UI work with `browse` (OpenCode's Chrome driver, through its
paired extension in your Chrome) since 2026-11-18, and with agent-browser first since 2026-12-09
(below): the server is declared in `.opencode/opencode.json`
(workers don't read the global config) and `browse_*` is allowed in the agent's permissions, while
OpenCode's `execute` stays denied. The rules are in AGENTS.md ("Browser checks"). The lead still
checks every UI step in Claude in Chrome before committing.

## Researchers' browser: agent-browser

Since 2026-12-09 (owner request) the **researcher** browses with
[agent-browser](https://github.com/vercel-labs/agent-browser) (Vercel Labs, Apache-2.0): a native
CLI that drives a headless Chrome for Testing of its own, one shell command at a time. Why it
replaced `browse` as the first choice:

- **Phone views work.** `set device "iPhone 14"` is a plain argument; `browse_emulate` lost its
  viewport object in the tool transport, which left three research briefs without phone views.
- **Fewer tokens.** `snapshot -i -c` lists only the controls, with short refs (`@e3`), and `read`
  returns a page's text (the rendered DOM after `open`, so JavaScript shops such as shoppy.mn
  read fine). Output is capped at 30,000 characters a command.
- **Isolation.** Its own browser and one session per worker (`AGENT_BROWSER_SESSION` = the worker
  name, set by `spawn.sh`; `stop.sh` closes it), not the owner's signed-in Chrome.

`browse` stays as the fallback for sites that block a headless browser (Cloudflare, Akamai). The
researcher's rules (`.opencode/agents/researcher.md`) allow `agent-browser *` and deny attaching to
another browser or session, sign-ins and stored state, downloads and uploads, plugins, its AI chat
and MCP server, setup commands, and shell chaining or redirection. Like every guardrail here, these
are glob rules on the command line, not a sandbox.

Install (once per machine, checked by `doctor.sh`):

```
npm install -g agent-browser@0.45.0
agent-browser install        # Chrome for Testing, ~190 MB in ~/.agent-browser/browsers
```

**Tester and implementer** (owner, 2026-12-09): they also work in agent-browser first, but
`spawn.sh` locks their browser to `localhost` (`AGENT_BROWSER_ALLOWED_DOMAINS`; their rules deny
overriding it), and they must **also verify in the owner's real Chrome** with `browse`:

- The tester walks every journey in agent-browser (J7 mobile width included), then repeats every
  FAIL and BLOCKED step and J2 end to end in the owner's Chrome ("Real Chrome check" in its report).
- The implementer checks the storefront at 390 and 1440 px in agent-browser, then the same pages,
  and dashboard pages (they need the owner's signed-in session), in the owner's Chrome
  (AGENTS.md "Browser checks").
- Phone widths are agent-browser only: `browse_emulate` drops the viewport.

## Development phases (owner priority)

API → Admin dashboard (matching Saleor, wired to the real API) → QA → Storefront. The storefront
(M4 and the parts moved to Phase 4) starts only after you confirm API and Admin are complete;
confirmed on 2026-11-19.
`PLAN.md` decides which step is approved.

## Facts the scripts rely on (verified 2026-11-09)

- Herdr has no per-repo config (templates are global), so `spawn.sh` launches with `hc run`.
- `hc run <cmd>` doesn't get your login `PATH`; the scripts pass absolute binaries.
- The first message to a just-started OpenCode TUI can be dropped; `spawn.sh` retries only when
  Herdr reports `not_started` and the turn hasn't advanced.
- OpenCode falls back to its full-permission **build** agent if the requested agent is missing or
  not `mode: primary`; `spawn.sh` refuses to launch in that case.
- The TUI has no `--agent`/`--model` flags: they go through `OPENCODE_CONFIG_CONTENT`, which needs
  `--standalone`. `OPENCODE_CONFIG_DIR` (set by `spawn.sh`) replaces the global OpenCode config, so
  every worker uses this repo's `.opencode/` definitions even in a worktree.
- Permission rules are ordered, **last match wins**; `edit` globs are repo-relative; shell rules
  match the whole command string. The `browser` rule does not gate MCP tools; `browse_*` and
  OpenCode's `execute` must be denied explicitly.
- Guardrails are not a sandbox: the real protection is the worktree, no commit rights, the lead
  reading the actual diff, and you landing the change.
