# Master design 15: harness integrations (2026-12-14)

> MOVED 2026-12-15: this section's pieces now live in [A4](views/A4-how-people-reach-the-box-channels-and-harnesses.md), [D7](views/D7-what-ships-per-harness.md), [assessments](outside-the-design/assessments.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: research inventory and proposal. Design only, nothing built. Asked for by Torian at 10:32Z and 12:33Z.

## 1. Goal

When a user works in a harness, Naive should behave as well as the harness allows. This page lists what each harness supports and what Naive ships for it. It follows the model of Ollama's integrations page and Stripe's agents page.

```mermaid
flowchart LR
  subgraph Naive["What Naive ships (once)"]
    MCP["Remote MCP server<br/>Streamable HTTP + OAuth 2.1"]
    SK["Skills (Agent Skills format)<br/>/.well-known/agent-skills/index.json"]
    PL["One plugin per marketplace<br/>(MCP + skills + agents + hooks)"]
    CLI["naive agent setup<br/>detects harnesses, installs"]
    MD[".md copy of every docs page<br/>+ llms.txt"]
  end
  CLI --> PL
  PL --> MCP
  PL --> SK
  subgraph H["Harnesses"]
    CC[Claude Code] ; CX[Codex] ; GB["Grok Build (was Cursor)"] ; GM[Gemini / Antigravity CLI]
    OC[OpenCode] ; DV["Devin (was Windsurf)"] ; VS[Copilot in VS Code]
    CD["Claude apps + Duet"] ; CG[ChatGPT] ; GK[grok.com] ; PX[Perplexity] ; MS[Copilot Studio]
    HE[Hermes Agent] ; OW[OpenClaw]
  end
  PL --> CC & CX & GB & OW & DV & VS & CD & CG
  MCP --> GK & PX & MS & HE & GM & OC
```

## 2. The pattern every serious platform uses

Stripe has the most complete version, then Cloudflare, Context7 and Supabase.

1. **One remote MCP server** over Streamable HTTP, with OAuth 2.1 (CIMD and DCR) and a bearer token for CI. This is the one thing every harness below accepts. Read-only tools carry `readOnlyHint`, because ChatGPT treats any other tool as a write and asks first. Fixed API keys and custom headers are avoided, because ChatGPT public listings and Perplexity reject them.
2. **Skills in the Agent Skills format** (SKILL.md), published at `/.well-known/agent-skills/index.json` with a sha256 digest per entry (Cloudflare's draft RFC). The older `/.well-known/skills/` path, which Stripe uses, is served too. `.agents/skills/` is the most portable install path: Codex, Grok Build, Gemini, OpenCode, Devin and VS Code all read it.
3. **One plugin per marketplace**, bundling the MCP server, skills, agents and hooks so they update together. Claude's `.claude-plugin` format is a de facto common format: Codex, Devin and VS Code read it. Agent Plugins 1.0 (agent-plugins.org) is accepted by Grok Build, VS Code and Devin.
4. **One setup command**, `naive agent setup` (like `stripe agent setup` and `ollama launch`). It detects installed harnesses, installs the plugin where one exists, and otherwise falls back to MCP plus skills.
5. **Docs for agents.** Each docs page has a `.md` copy, and there is an llms.txt.
6. **Listing.** The MCP Registry, plus each vendor directory: Anthropic's, OpenAI's (which needs test cases, a demo video and a test account), Cursor and Grok's, and ClawHub.

Keeping it working: plugins auto-update; marketplace entries pin a git ref or sha (`claude plugin validate`); and safety lives on the server, not in the harness. No platform found publishes tests of its integrations. Naive would: a probe per harness and version (section 6).

## 3. Coding agents

| Harness | MCP config | Skills path | Plugin | Subagents | Hooks | Rules file | Sandbox / deny | Headless | Own model endpoint |
|---|---|---|---|---|---|---|---|---|---|
| Claude Code | `.mcp.json`, `~/.claude.json`; stdio, HTTP | `.claude/skills` | `.claude-plugin/` | `.claude/agents/*.md` | 33 events, `settings.json` | CLAUDE.md, `.claude/rules` | allow/ask/deny; Bash sandbox | `claude -p --bare` | `ANTHROPIC_BASE_URL` (Anthropic format) |
| Codex | `~/.codex/config.toml` (project config only in trusted projects) | `.agents/skills` | root `plugin.json`; reads `.claude-plugin/marketplace.json` | `.codex/agents/*.toml` (local only) | 14 events, `hooks.json` | AGENTS.md (32 KiB cap) | `sandbox_mode`, `approval_policy` | `codex exec --json` | `[model_providers]` in user config only |
| Grok Build (was Cursor) | `.cursor/mcp.json`; TUI `grok mcp add` | `.agents/skills`, also reads `.claude/skills` | `.cursor-plugin/` or Agent Plugins | `.cursor/agents`, `.claude/agents` | about 21 events, `.cursor/hooks.json` | `.cursor/rules/*.mdc`, AGENTS.md | allowlists only (no deny), sandbox network deny | `grok -p` | BYOK; base URL unconfirmed |
| Gemini CLI (now Antigravity for free tier) | `.gemini/settings.json` | `.gemini/skills`, `.agents/skills` | extensions | `.gemini/agents` | 11 events | GEMINI.md | policy engine + sandbox | `-p` | unconfirmed |
| OpenCode | `opencode.json` | `.opencode/skills`, `.claude/skills`, `.agents/skills` | JS/TS plugins | `.opencode/agents` | via plugins | AGENTS.md, falls back to CLAUDE.md | allow/ask/deny, **no sandbox** | `opencode run` | yes, any OpenAI or Anthropic compatible |
| Devin (was Windsurf) | `.devin/mcp_config.json` | `.devin/skills`, `.agents/skills` | `.devin-plugin/`, falls back to `.claude-plugin/` | yes | PreToolUse, PostToolUse, Stop... | AGENTS.md, `.devin/rules` | allow/ask/deny, `--sandbox` | `devin -p` | no (built-in models only) |
| Copilot in VS Code | `.mcp.json`, `~/.copilot/mcp-config.json` | `.github/skills`, also `.claude/skills`, `.agents/skills` | Agent Plugins, `.claude-plugin` | `.github/agents/*.agent.md` | 9 events; also reads `.claude/settings.json` | copilot-instructions, AGENTS.md, CLAUDE.md | sandbox off by default | `copilot -p` | Custom Endpoint provider |

Hosted and headless limits that matter to our runtime:
- `claude -p` cannot do an OAuth sign-in to an MCP server. Without `--bare` it runs a repository's hooks and `.mcp.json` servers with no trust prompt, so our runtime always passes `--bare`.
- Codex custom agents run only in local clients.
- Gemini's `ask_user` counts as deny in non-interactive mode.
- Grok Build cloud agents ignore `~/.cursor/mcp.json`.

## 4. Assistants and messaging

| Harness | MCP | Skills | How to list | Confirmation of actions | Lives in |
|---|---|---|---|---|---|
| Claude apps (claude.ai, Desktop, mobile) | Remote connector on public HTTPS, OAuth; local only in Desktop (.mcpb, private) | ZIP upload or plugin | Directory via developer portal: plugin or remote connector | Asks per tool, "Allow always"; Research mode runs tools without asking | Web, desktop, mobile |
| Claude Duet | Uses the user's Claude connectors (custom MCP unconfirmed) | Carried over from the account | Plugins | Asks before email or payment; may save drafts | Its own messaging app; sends email with approval |
| ChatGPT (and Codex in desktop) | Developer mode; OAuth (CIMD/DCR); public servers cannot use API keys | Inside plugins | Plugin ZIP; review with tests, demo, test account; daily rescans | Every tool without `readOnlyHint` confirmed | Web, desktop, mobile |
| grok.com | Custom connector URL, public | unconfirmed | No public directory found | unconfirmed | Web |
| Perplexity | Custom remote connector, OAuth or key, fixed source IPs | unconfirmed | Org admins | unconfirmed | Web; Slack unconfirmed |
| Copilot Studio / M365 | Streamable HTTP only; OAuth or user key | unconfirmed | Admin approval in M365 | unconfirmed | Teams, M365 (unconfirmed) |
| Hermes Agent (Nous) | stdio, HTTP; OAuth 2.1 | agentskills.io; Skills Hub reads `.well-known` | GitHub repo of skills | Trust levels; `/approve` in chat | Self-hosted gateway: Telegram, Slack, WhatsApp, Signal, SMS, email, iMessage... |
| OpenClaw | stdio, HTTP; OAuth per sender; can itself be an MCP server | SKILL.md | ClawHub publish | Approval buttons in Slack, Telegram, Discord, Teams | Gateway, 30+ channels |

Hermes and OpenClaw are how an agent lives in WhatsApp, Telegram and iMessage. They are self-hosted on the user's machine with the user's own model keys. Duet is Anthropic's hosted counterpart.

## 5. What Naive ships per harness (one entry template)

Each harness gets one docs page in Ollama's shape:
1. **Get started:** `naive agent setup --harness <id>`.
2. **What works:** read records, write through the router, run workflows, decide (signed), with a ✓ or "not here" for each.
3. **What we install:** the config path, the MCP server entry, skills, subagents, rules file and hook.
4. **Signing:** how a person's act is signed there. Our CLI key store on the person's device signs. A harness never signs (12:12Z decision). Where no local key exists (hosted chat apps), the act is drafted and confirmed in our surface.
5. **Permissions:** the deny rules we write (as `naive sandbox` does today for Claude Code), and where the harness has no deny (Grok Build allowlists, OpenCode with no sandbox) we say so plainly.
6. **Headless:** the flags our hosted runtime uses.
7. **Limits and troubleshooting.**
8. **Probe:** the test that verifies the entry on a pinned harness version.

Today's seed: `packages/naive/src/interfaces/adapters/claude-code.json`, `mentura adapters verify`, the rules install (`.claude/`, `.cursor/rules/`, `.mcp.json`, AGENTS.md) and `naive sandbox`.

## 6. Verification

Each entry is declared until its probe passes on a pinned harness version, then verified, and broken when a probe or a real session fails. A probe is a headless run (`claude -p --bare`, `codex exec`, `grok -p`, `devin -p`, `copilot -p`, `opencode run`) that lists our MCP tools, loads one skill, makes one read and one held write, and checks that a direct file edit is denied. Assistants with no headless mode are checked by hand and marked so.

## 7. Skill level (decided 12:45Z: function level)

Torian: skills may belong at the process level, at the function level, or at the activity, task or step level.

Harnesses load every installed skill's name and description into context and pick by description. A few hundred process skills would crowd that list. Proposal, one level per job:
- **Function (13): the skills a harness sees.** Each says when to reach for that function, and it fetches the rest from the MCP server (`mentura_agent_brief`, skill suggestion).
- **Process: the unit of work.** Each process's workflow is an Effect program (decided 12-07), and its guidance is served on demand by the MCP server, not installed in the harness.
- **Activity and task: no separate skills.** They are steps of the process program.
- **Step: prompt text for one generate or judge step**, which the program calls and checks (standing rule).

This matches the sandbox rule (each level is a boundary, arrows go only to the parent): a harness enters at the function and descends through the program.

## 8. Renames found

Cursor's docs now redirect to docs.grok.com/build ("Grok Build", still `.cursor/` paths). Windsurf is now Devin Desktop and CLI. Gemini CLI was replaced by Antigravity CLI for free-tier users on 2026-06-18. Duet is Anthropic's Claude Duet.

## 9. Sources

Coding agents: code.claude.com/docs (mcp, plugins, headless, llm-gateway, hooks, sub-agents, sandboxing); learn.chatgpt.com/docs (extend/mcp, build-skills, hooks, config-advanced, subagents, plugins, non-interactive-mode, agents-md); docs.grok.com/build (mcp, hooks, skills, rules, subagents, plugins, permissions, sandbox, headless); geminicli.com/docs; opencode.ai/docs; docs.devin.ai; code.visualstudio.com/docs/agents; docs.github.com Copilot CLI.
Assistants: support.claude.com custom connectors; claude.com/docs connectors and plugins; support.claude.com Claude Duet; developers.openai.com developer-mode and apps-sdk submission; learn.chatgpt.com plugins; docs.grok.com connectors; perplexity.ai help 13915507; learn.microsoft.com Copilot Studio MCP; hermesagent.com docs; docs.openclaw.ai.
Patterns: docs.ollama.com/integrations; docs.stripe.com/building-with-llms, agents/plugin, mcp, skills, .well-known/skills/index.json; supabase.com/docs mcp; vercel.com/docs/mcp; linear.app/docs/mcp; mcp.sentry.dev; context7.com/docs; developers.cloudflare.com agents MCP; developers.notion.com MCP; llmstxt.org; agentskills.io; specification.website agent-skills discovery; registry.modelcontextprotocol.io; code.claude.com plugin-marketplaces.
Items marked unconfirmed were not found in official docs.
