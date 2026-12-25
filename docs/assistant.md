# Owner assistant (OpenClaw on the owner's Mac)

PLAN M20, ADR-0017, ARCHITECTURE §14. A Telegram bot that only the owner and
one more admin can talk to. It answers questions about the shop from live production data through six read-only
tools (`apps/assistant-mcp`) and cannot change anything: the app token is query-only.

## What runs where

| Piece | Where |
|---|---|
| OpenClaw 2026.12.5 (pinned) | `npm install -g openclaw@2026.12.5` under Node 26.14.0 (nvm). The service runs `~/.nvm/versions/node/v26.14.0/bin/node`: don't uninstall that Node version. |
| Gateway service | LaunchAgent `ai.openclaw.gateway` (`~/Library/LaunchAgents/ai.openclaw.gateway.plist`), port 18789 on 127.0.0.1 only |
| Config | `~/.openclaw/openclaw.json` (mode 600) |
| Secrets | `~/.openclaw/.env` (mode 600): `OPENCLAW_GATEWAY_TOKEN`, `TELEGRAM_BOT_TOKEN`, `OPENCODE_API_KEY`, `ASSISTANT_APP_TOKEN`. Never in the repo or a chat. |
| Shop tools | `../commerce-wt/assistant-runtime` (a detached checkout of `main` used only by the bot), started by OpenClaw as `node src/index.ts` with `ASSISTANT_API_URL=https://admin.dino-craft.lol/graphql` |
| Persona and rules | `~/.openclaw/workspace/SOUL.md` ("Тустай туслах": Mongolian, short, numbers only from tools) and `AGENTS.md` (the six tools, read-only, Ulaanbaatar dates, categories only from tool results, products shown as cards: one `message` send per product with the `image` URL from `search_products` as `media` and name, description, price, stock and category as the caption, at most 5 at a time). Edit them in Mongolian, then `openclaw gateway restart`; keep each under ~2,000 characters (they are sent with every message). |
| Model | `opencode-go/deepseek-v4.1-flash`, backup `opencode-go/glm-5.3-flash` (since 2026-12-09: DeepSeek sometimes goes silent for 120 s; the backup answers only then); it uses the OpenCode Go allowance the AI team uses |
| Logs | `~/Library/Logs/openclaw/gateway.log`, `~/.openclaw/logs/openclaw-<date>.log`; transcripts in `~/.openclaw/agents/main/agent/openclaw-agent.sqlite` |

## Locked down (config, 2026-12-09)

- Telegram: `dmPolicy: "allowlist"`, `allowFrom` holds two user ids (the owner, and one more admin since 2026-12-09; owner-only chat commands stay with `commands.ownerAllowFrom`, the owner). The ids are only in the config, never in this public repo: `openclaw config get channels.telegram.allowFrom`. To add someone: `openclaw config set channels.telegram.allowFrom '[...]' --strict-json`, then `openclaw gateway restart`, `groupPolicy: "disabled"`,
  `configWrites: false`. In @BotFather, `/setjoingroups` → Disable.
- Tools: profile `messaging`, the fs/runtime/web/ui/memory/automation groups and the session tools
  denied, `tools.exec.security: "deny"`, and a hard allowlist `tools.gatewayPolicy.allow` with the
  six `shop__*` tools plus `dispatch_action`, `tool_describe`, `message` (action `send`),
  `session_status`, `ask_user`.
- Plugins: `plugins.allow: ["telegram", "opencode-go"]` (`memory-core` always loads; its dreaming
  is off). No ClawHub skills. `browser`, `cron`, telemetry and update checks off; chat commands
  `/bash` and `/config` off.
- `openclaw security audit`: 0 critical. Remaining warnings: no trusted proxies (none is used), and
  an unpinned install record of the `opencode` plugin that the allowlist keeps from loading.

## Everyday commands

Run them with Node 26: `nvm use 26.14.0` first.

```sh
openclaw gateway status                 # running? which Node?
openclaw channels status --probe        # Telegram connected?
openclaw gateway restart                # after a config or .env change (it may print a startup
                                        # "tip" before it is ready; check status after ~15 s)
openclaw gateway stop | start
openclaw security audit
openclaw config validate
```

Which tools the bot used (names only, no message text):

```sh
sqlite3 -readonly ~/.openclaw/agents/main/agent/openclaw-agent.sqlite \
  "select event_json from transcript_events where message_role='assistant'" |
  jq -r '.message.content[]? | select(.type=="toolCall") | "\(.name) \(.arguments.id // "")"' | sort | uniq -c
```

Only `dispatch_action`/`tool_describe` with `mcp:shop:shop__…` ids are expected.

## Revoke or rotate

- **App token** (the bot's access to shop data): dashboard → Extensions → Owner assistant → delete
  the token, or deactivate the app. The bot loses access at once. A new token goes into
  `ASSISTANT_APP_TOKEN` in `~/.openclaw/.env`, then `openclaw gateway restart`.
- **Telegram token:** @BotFather → `/revoke`, put the new one in `TELEGRAM_BOT_TOKEN`, restart.
- **OpenCode key:** revoke it on opencode.ai, put the new one in `OPENCODE_API_KEY`, restart.
- **Stop everything:** `openclaw gateway stop` (or `openclaw gateway uninstall` to remove the service).

## Updating

- **Shop tools** after a change to `apps/assistant-mcp` reaches `main`:
  `git -C ../commerce-wt/assistant-runtime fetch origin && git -C ../commerce-wt/assistant-runtime checkout --detach origin/main && (cd ../commerce-wt/assistant-runtime && pnpm install --frozen-lockfile --filter "@commerce/assistant-mcp...")`,
  then `openclaw gateway restart`.
- **OpenClaw:** read the release notes (security fixes ship most weeks), then
  `npm install -g openclaw@<version> --allow-scripts=openclaw`, `openclaw config validate`,
  `openclaw gateway restart`, `openclaw security audit`, one test message. Update the pinned
  version in this file.
