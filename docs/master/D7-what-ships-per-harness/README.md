# D7 What ships per harness

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding |
| Layer (MOF) | Binding (realizes M2 and M1 on outside harnesses) |
| Platform (MDA, relative) | Specific to each outside harness (Claude Code, Codex, Grok Build, Gemini CLI, OpenCode, Devin, Copilot, and the assistants), each at a pinned version |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Serves | FD2, FD3, FD4, FD7 |
| Verification method | inspection and model checking ([Retire.tla](../B15-programs/models/retire/Retire.tla)); headless probes per harness |
| Evidence | [Retire.tla](../B15-programs/models/retire/Retire.tla) |
| Encoded as schema | no |
| Implemented | partly (seed adapter `packages/naive/src/interfaces/adapters/claude-code.json`, `mentura adapters verify`, and `naive sandbox` exist; setup CLI, per-harness clearance filtering, nightly probes, and hosted start questions remain open builds) |
| Sources | 15 1. Goal; 15 5. What Naive ships per harness (one entry template); 15 6. Verification; 15 7. Skill level (decided 12:45Z: function level); 15 9. Sources |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [D3](../D3-models-and-ai/README.md) (tools generated from statecharts, typed failures, skills), [B1](../B1-levels-0-to-6/README.md) (skills at function level, guidance per process), [B12](../B12-authority-and-threat-model/README.md) (audience clearance and CLI signing), [B15](../B15-programs/README.md) (retire act and person waits). Go to market now is this plugin (12-14 04:10Z); our own harness is [D6](../D6-our-harness/README.md).

## Stakeholders and concerns

| Stakeholder | Concern | How this view answers it |
|---|---|---|
| Torian (founder and owner) | Go to market now as a plugin inside the harnesses founders already use without fragmenting Naive's gate, skills, or security model. | Defines one shared shipping core (remote MCP server, Agent Skills index, one plugin per marketplace, idempotent setup CLI) and one per-harness docs and probe template. |
| Founders using third-party harnesses | Need one-command setup, clear visibility into what works or does not work in their harness, and uncluttered skill lists. | Ships only the 13 function-level skills into the harness, serves process guidance on demand over MCP, documents exact capability support and deny-rule limits, and makes setup idempotent. |
| Security and authority reviewers | Need assurance that a third-party harness never signs acts, never reads `.env*` or secrets, and never receives C4 or above-clearance records. | Keeps signing exclusively in Naive's local CLI key store (or Naive's surface when no local key exists), writes deny rules per harness, and filters every MCP reply at the door by the lower of person and harness clearance (EE-342). |
| Release and harness maintainers | Harness updates silently break MCP config, hooks, or sandboxing if unmonitored. | Tracks each harness entry as declared, verified, or broken via release-gating and nightly headless probes, and retires dropped or broken entries through the one retire act ([Retire.tla](../B15-programs/models/retire/Retire.tla)). |

## Context

When a user works in a harness, Naive should behave as well as the harness allows. This view specifies what Naive ships once for all harnesses, what each harness entry documents and installs, how entries are verified by headless probes, and how skills map onto the APQC hierarchy. It follows the model of Ollama's integrations page and Stripe's agents page.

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
    CC[Claude Code] ; CX[Codex] ; GB["Grok Build (was Cursor, to verify)"] ; GM[Gemini / Antigravity CLI]
    OC[OpenCode] ; DV["Devin (was Windsurf, to verify)"] ; VS[Copilot in VS Code]
    CD["Claude apps + Duet"] ; CG[ChatGPT] ; GK[grok.com] ; PX[Perplexity] ; MS[Copilot Studio]
    HE[Hermes Agent] ; OW[OpenClaw]
  end
  PL --> CC & CX & GB & OW & DV & VS & CD & CG
  MCP --> GK & PX & MS & HE & GM & OC
```

## Black box

| Aspect | Contract |
|---|---|
| Purpose | Package and verify Naive's plugin, remote MCP server, skills, deny rules, and setup flow across every supported outside harness so founders can work in the harness they already use. |
| Function | Expose one remote MCP server (Streamable HTTP + OAuth 2.1), one Agent Skills discovery index, one plugin per marketplace, idempotent `naive agent setup`, and one 9-part docs and probe entry per harness. |
| Authority | A harness never signs a person's act (our local CLI key store signs, or hosted chat apps draft for confirmation in Naive's surface); every harness's model provider is an EE-342 audience filtered at the door by the lower of person and harness clearance (C4 never reaches a harness); deny rules block `.env*` and secrets where supported. |
| Behavior | Setup writes each entry under one fixed Naive key and replaces it on re-run; each harness entry moves from declared to verified when its probe passes on a pinned version, to broken when a probe or session fails, and ends only through the one retire act ([Retire.tla](../B15-programs/models/retire/Retire.tla)). |
| Structure | One shared Naive shipping core paired with per-harness adapter entries and exactly 13 installed function-level skills; process guidance is served on demand over MCP rather than installed locally. |
| Derivation | Tools, skills, and `start` onboarding questions are derived from Naive's statecharts, capability manifest, and `start` kind program (EE-346) and served over MCP. |
| Effects | Installs harness config files, MCP entries, rules, and hooks on the user's machine; runs headless probe sessions against pinned harness versions; creates hosted boxes on the Naive platform (never local folders). |
| Observation | Per-harness entry state (declared, verified at pinned version, broken), probe pass/fail records on every Naive platform release and nightly run, and [D3](../D3-models-and-ai/README.md) model conformance scores. |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Realize the go-to-market plugin strategy (2026-12-14 04:10Z) via adapter definitions seeded at `packages/naive/src/interfaces/adapters/claude-code.json` and verified through headless probes. |
| Function | Serves MCP via `tools/repos/effect/packages/effect/src/ai` `McpServer` (`D3:reasoning-loop`) with Streamable HTTP + OAuth 2.1, publishes `/.well-known/agent-skills/index.json`, and installs per-harness rules and MCP entries via `naive agent setup` and `mentura adapters verify`. |
| Authority | Local signing uses Naive's CLI key store (`B12:signing-key`); door clearance filtering (`B12:permission`, EE-342) caps MCP replies by `min(person clearance, harness clearance)` and excludes C4; `naive sandbox` writes deny rules where the harness supports them and documents gaps plainly where it does not. |
| Behavior | Probes execute headless commands (`claude -p --bare`, `codex exec`, `grok -p`, `devin -p`, `copilot -p`, `opencode run`) checking tool listing, skill loading, one read, one held write, and direct-edit denial; retirement follows [Retire.tla](../B15-programs/models/retire/Retire.tla) (`B15:workflow-run`). |
| Structure | Maps the APQC hierarchy (`B1:element`) to harness context: 13 function skills installed, process guidance served on demand via `mentura_agent_brief`, activities and tasks as program steps, and step prompts inside generate/judge calls. |
| Derivation | `start` business onboarding questions derive from the `start` kind's program (EE-346) over MCP; two harnesses used by one person share the same router and `D4:worker` business entity door. |
| Effects | `naive agent setup` writes idempotently under one fixed Naive key in each harness's config (e.g. `.claude/`, `.cursor/rules/`, `.mcp.json`, `AGENTS.md`); release and nightly probe jobs verify live harness versions. |
| Observation | Probe runs update entry status (declared -> verified -> broken) and complement the `D3:reasoning-loop` harness x model conformance suite; manual verification marks assistants without headless modes. |

### What Naive ships per harness (one entry template)

Each harness gets one docs page in Ollama's shape:
1. **Get started:** `naive agent setup --harness <id>` (not built).
2. **What works:** read records, write through the router, run workflows, decide (signed), with a ✓ or "not here" for each.
3. **What we install:** the config path, the MCP server entry, skills, subagents, rules file and hook. Setup writes each entry under one fixed Naive key and replaces it, so running `naive agent setup` twice leaves one of each; the probe after setup checks that exactly one Naive MCP entry exists.
4. **Signing:** how a person's act is signed there. Our CLI key store on the person's device signs. A harness never signs (12:12Z decision). Where no local key exists (hosted chat apps), the act is drafted and confirmed in our surface.
5. **What its model may see:** the harness's model provider is an audience on the visibility ladder with a clearance a person sets; every MCP reply is filtered at the door by the lower of the person's clearance and the harness's, and C4 never reaches a harness (EE-342, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)).
6. **Permissions:** the deny rules we write (as `naive sandbox` does today for Claude Code), and where the harness has no deny (Grok Build allowlists, OpenCode with no sandbox) we say so plainly.
7. **Headless:** the flags our hosted runtime uses.
8. **Limits and troubleshooting.**
9. **Probe:** the test that verifies the entry on a pinned harness version.

Not built: a clearance per harness and the filtering of MCP replies by it.

Today's seed: `packages/naive/src/interfaces/adapters/claude-code.json`, `mentura adapters verify`, the rules install (`.claude/`, `.cursor/rules/`, `.mcp.json`, AGENTS.md) and `naive sandbox`.

### Verification

Each entry is declared until its probe passes on a pinned harness version, then verified, and broken when a probe or a real session fails. A probe is a headless run (`claude -p --bare`, `codex exec`, `grok -p`, `devin -p`, `copilot -p`, `opencode run`) that lists our MCP tools, loads one skill, makes one read and one held write, and checks that a direct file edit is denied. Assistants with no headless mode are checked by hand and marked so. A probe checks an installation; the conformance suite in [D3](../D3-models-and-ai/README.md) checks how a model behaves through it.

What starts a probe run: every Naive platform release runs all probes before it ships, and a nightly run probes each harness's latest version, so a harness update that breaks an entry is found before a person meets it. A pass at a version moves the entry to verified at that version; a failure moves it to broken. The probe runs and their schedule are not built.

### Skill level (decided 12:45Z: function level)

Torian: skills may belong at the process level, at the function level, or at the activity, task or step level.

Harnesses load every installed skill's name and description into context and pick by description. A few hundred process skills would crowd that list. So each level has one job (decided 12:45Z):
- **Function (13): the skills a harness sees.** Each says when to reach for that function, and it fetches the rest from the MCP server (`mentura_agent_brief`, skill suggestion).
- **Process: the unit of work.** Each process's workflow is an Effect program (decided 12-07, [D1](../D1-the-levels-in-effect/README.md)), and its guidance is served on demand by the MCP server, not installed in the harness.
- **Activity and task: no separate skills.** They are steps of the process program.
- **Step: prompt text for one generate or judge step**, which the program calls and checks (standing rule).

This matches the sandbox rule (each level is a boundary, arrows go only to the parent): a harness enters at the function and descends through the program.

Starting a business is the `start` kind's program (EE-346). Its questions and their order are data served over MCP, as setup's already are, and the box is created on the Naive platform, never as a local folder. The entry skill only says when to reach for it. Each harness entry also ships deny rules for `.env*` files and secrets. Not built (owner F-master): the start questions over MCP, the hosted create, and the deny rules.

### Sources

Coding agents: code.claude.com/docs (mcp, plugins, headless, llm-gateway, hooks, sub-agents, sandboxing); learn.chatgpt.com/docs (extend/mcp, build-skills, hooks, config-advanced, subagents, plugins, non-interactive-mode, agents-md); docs.grok.com/build (mcp, hooks, skills, rules, subagents, plugins, permissions, sandbox, headless); geminicli.com/docs; opencode.ai/docs; docs.devin.ai; code.visualstudio.com/docs/agents; docs.github.com Copilot CLI.
Assistants: support.claude.com custom connectors; claude.com/docs connectors and plugins; support.claude.com Claude Duet; developers.openai.com developer-mode and apps-sdk submission; learn.chatgpt.com plugins; docs.grok.com connectors; perplexity.ai help 13915507; learn.microsoft.com Copilot Studio MCP; hermesagent.com docs; docs.openclaw.ai.
Patterns: docs.ollama.com/integrations; docs.stripe.com/building-with-llms, agents/plugin, mcp, skills, .well-known/skills/index.json; supabase.com/docs mcp; vercel.com/docs/mcp; linear.app/docs/mcp; mcp.sentry.dev; context7.com/docs; developers.cloudflare.com agents MCP; developers.notion.com MCP; llmstxt.org; agentskills.io; specification.website agent-skills discovery; registry.modelcontextprotocol.io; code.claude.com plugin-marketplaces.
Items marked unconfirmed were not found in official docs.

## Relationships

Declared in `interface.json`:

- **Uses on the graph:** `B1:element` (APQC function-level skill boundary and sandbox hierarchy), `B12:permission` (EE-342 per-harness audience clearance filtering and C4 exclusion), `B12:signing-key` (local CLI key store signing; harnesses never sign), `B15:workflow-run` (retire act lifecycle for broken or dropped harness entries, plus person-step confirmation for keyless chat apps), `D3:reasoning-loop` (MCP tool generation, typed failures, and harness x model conformance suite), and `D4:worker` (shared router and per-business door serialization when one person uses two harnesses).
- **Off-graph bindings:** [D1](../D1-the-levels-in-effect/README.md) (process workflows as Effect programs) and [D6](../D6-our-harness/README.md) (our own harness compared against the go-to-market plugin).

## Runtime views

### 1. Idempotent harness setup and initial probe

Trigger: a founder runs `naive agent setup` for a target harness (or installs the marketplace plugin).

1. Setup detects the target harness, reads its config path, and writes the Naive MCP server entry, the 13 function skills, rules, hooks, and `.env*` deny rules under one fixed Naive key (replacing any prior Naive entry so re-running setup leaves exactly one of each).
2. The post-setup probe runs the harness headlessly (e.g. `claude -p --bare`), confirms exactly one Naive MCP entry is registered, lists Naive MCP tools, loads one function skill, performs one read and one held write, and verifies that a direct file edit is denied.
3. On pass, the harness entry transitions from declared to verified at that pinned harness version.

### 2. Live MCP session with clearance filtering, signing, and retirement

1. **Read and write:** A founder works inside a third-party harness (or switches between two harnesses). Both meet the same router and `Business` door ([D4](../D4-durability-cluster-and-workers/README.md)). Every MCP reply is filtered at the door by the lower of the person's clearance and the harness's clearance, and C4 never leaves.
2. **Signing:** When an act requires a person's signature, the local CLI key store signs it; in a hosted chat assistant with no local key, the act is drafted and awaits confirmation in Naive's surface like any person step.
3. **Probe failure and retirement:** When a nightly or release probe fails against a new harness version, the entry moves to broken; a dropped or permanently broken harness ends through the single retire act ([Retire.tla](../B15-programs/models/retire/Retire.tla)).

## Models

This view binds the [TLA+](ref:tla-plus) retirement model [Retire.tla](../B15-programs/models/retire/Retire.tla), ensuring a broken entry or dropped harness ends cleanly through the single retire act without unguarded deletion or lingering live state. All 3 TLC configs were verified via `node packages/daedalus/scripts/tla.ts`:

| Model | Config | Result | Property checked |
|---|---|---|---|
| [Retire.tla](../B15-programs/models/retire/Retire.tla) | `design.cfg` | holds | Full retire act protocol holds all invariants |
| [Retire.tla](../B15-programs/models/retire/Retire.tla) | `nofreeze.cfg` | breaks | Skipping the freeze step allows mutations during retirement |
| [Retire.tla](../B15-programs/models/retire/Retire.tla) | `noguard.cfg` | breaks | Dropping the retirement guard allows unguarded retirement |

## Quality

- **Idempotency:** Running `naive agent setup` repeatedly replaces the single fixed Naive key rather than duplicating MCP entries or rules.
- **Low context bloat:** Installing only the 13 function-level skills keeps harness context lists compact while serving process guidance on demand over MCP.
- **Fail-closed security:** Harnesses never hold signing keys, deny rules block `.env*` and secrets where supported, and door clearance filtering guarantees C4 never reaches a harness.
- **Continuous compatibility:** Release-gating and nightly probes catch upstream harness regressions before founders encounter them.

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| D7-C1 | Running `naive agent setup` writes each harness entry under one fixed Naive key and replaces it idempotently rather than duplicating entries. | code predicate | none: pending implementation (see Open work) |
| D7-C2 | Only the 13 function-level skills are installed per harness; process guidance is served on demand over MCP. | code predicate | none: pending implementation (see Open work) |
| D7-C3 | Signing happens only through our CLI key store on the person's device (or our confirmation surface when no local key is present); a harness never signs. | code predicate | none: pending implementation (see Open work) |
| D7-C4 | Every MCP reply to a harness is filtered at the door by the lower of the person's and the harness's clearance, and C4 never reaches a harness (EE-342). | code predicate | none: pending implementation (see Open work) |
| D7-C5 | A harness catalog entry stays `declared` until its installation probe passes (list tools, load skill, read, held write, direct edit denied), becomes `verified` after, and flips to `broken` when a probe or session fails. | code predicate | none: pending implementation (see Open work) |
| D7-C6 | Retiring a harness connection follows the one retire act and is refused while live references remain. | model invariant | [Retire.tla](../B15-programs/models/retire/Retire.tla) |
| D7-C7 | Version-skew handling between an installed plugin and the hosted Naive platform (warn vs refuse writes) is settled before release. | person's act | none: open decision (Gap 1) |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): Architecture description viewpoint, stakeholders, and concerns.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): Lifecycle stage and verification discipline.
- [arc42](ref:arc42): 13-section view structure (EE-406).
- [TLA+](ref:tla-plus): Formal verification of the retirement protocol in `Retire.tla`.

## Decisions

| Decision | Summary |
|---|---|
| 2026-12-14 04:10Z (Torian) | Go to market now as a plugin inside the harnesses people already use. |
| 2026-12-14 12:12Z (Torian) | Our CLI key store on the person's device signs; a harness never signs. |
| 2026-12-14 12:45Z (Torian) | Install skills at the function level only (13 skills); serve process guidance on demand over MCP. |
| EE-342 | Every harness's model provider is an audience on the visibility ladder; MCP replies filter at the door by the lower of person and harness clearance, and C4 never reaches a harness. |
| EE-346 | Starting a business is the `start` kind's program served over MCP, creating the box on the Naive platform. |
| Proposed EE (for Torian) | Define the version-skew policy when an installed plugin is older than the hosted Naive platform or a harness updates past its probed version (Gap 1: warn vs refuse writes). |
| Proposed EE (for Torian) | Verify and confirm the two marked harness renames ("Grok Build (was Cursor, to verify)" and "Devin (was Windsurf, to verify)") before publishing the public integrations catalog. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | open | an installed plugin older than the hosted Naive platform version, and a harness updated past its probed version, are not built (owner F-master) |
| 2 | answered | an entry is declared until its probe passes, verified after, and broken when a probe or a real session fails ([Verification](#verification)) |
| 3 | answered | a probe runs on every Naive platform release and nightly against each harness's latest version ([Verification](#verification)) |
| 4 | answered | a missing capability shows as "not here", and a harness with no deny rules is named ([What Naive ships per harness](#what-naive-ships-per-harness-one-entry-template)) |
| 5 | answered | with no local key the act is drafted and confirmed in our surface, where it waits like any person step ([What Naive ships per harness](#what-naive-ships-per-harness-one-entry-template) item 4) |
| 6 | answered | setup writes each entry under one fixed key and replaces it ([What Naive ships per harness](#what-naive-ships-per-harness-one-entry-template) item 3) |
| 7 | answered | the probe lists tools, loads a skill, makes a read and a held write, and checks a direct edit is denied ([Verification](#verification)); [D3](../D3-models-and-ai/README.md) 2c checks the model |
| 8 | answered | only the 13 function skills are installed; process guidance is served on demand ([Skill level](#skill-level-decided-1245z-function-level)) |
| 9 | answered | a harness's model provider is an audience with a clearance a person sets; every MCP reply is filtered at the door by the lower of the person's and the harness's clearance, and C4 never reaches a harness ([What Naive ships per harness](#what-naive-ships-per-harness-one-entry-template) item 5; [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) |
| 10 | answered | two harnesses of one person meet the same router and door ([D3](../D3-models-and-ai/README.md) 2a, [D4](../D4-durability-cluster-and-workers/README.md)) |
| 11 | answered | a broken entry or a dropped harness ends through the one retire act ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), [Retire.tla](../B15-programs/models/retire/Retire.tla)) |
| 12 | answered | our CLI key store signs and a harness never signs; the deny rules we write ([What Naive ships per harness](#what-naive-ships-per-harness-one-entry-template) items 4 and 5) |

## Open work

1. **Idempotent `naive agent setup` CLI:** Build harness detection, fixed-key config installation, and `.env*` deny rules across supported harnesses.
2. **Per-harness audience clearance and MCP reply filtering (EE-342):** Store a clearance per harness and filter every MCP reply at the door by `min(person clearance, harness clearance)`, blocking C4.
3. **Release-gating and nightly headless probe suite:** Automate headless probes on every Naive platform release and nightly against each harness's latest version, updating entry state (declared, verified, broken).
4. **Hosted `start` onboarding over MCP (EE-346):** Serve the `start` kind's questions over MCP and create the business box on the Naive platform.
5. **Plugin and harness version-skew handling (Gap 1):** Implement version-skew detection and policy enforcement when an installed plugin trails the hosted Naive platform or a harness updates past its probed version.

## Folded out of this view
- 2026-12-15 gap rules (R6) and local fix: what starts a probe run (release and nightly), and setup that replaces its own entries.
- 2026-12-15 review: parts renumbered 1 to 5 (they were 1, 5, 6, 7, 9). Part 4 said "Proposal" though the level was decided at 12:45Z. The two renames are marked "to verify", because the sources say unconfirmed items are marked and none was.
- Added the "Binds" line and the go-to-market decision (plugin now, 12-14 04:10Z).
- Probes linked to D3's conformance suite; the renames found (section 15 s8) were a dated assessment and are not kept.
- No superseded text found.
