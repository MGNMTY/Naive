Superseded where it conflicts by CONCURRENCY_COORDINATION_2026-12-13.md (Torian: one provider, no cross-family verifier).

# Multi-agent coordination: research brief for Naive

Date: 2026-12-12 (America/Chicago). Status: research only. No repo was edited and no PR was opened.
Goal: help Torian decide how Naive coordinates agents, especially his idea of one specialist per verb or resource.

![Where coordination sits in Naive](COORDINATION_BRIEF_2026-12-12_diagram.png)

Source tags used throughout:
- **[T]** Torian's own share (he sent the link himself).
- **[B]** Torian's X bookmark (cited by its x.com URL).
- **[X]** the X teammate agent's earlier research (transcript 10a4b729…).
- **[N]** new, found for this brief.
- **(unverified)** I could not check the primary source, so the claim rests on a summary.

## 1. Short answer

1. The evidence supports the shape Naive already has: a central orchestrator for control, a shared board for information, and one validation point before anything is committed.
2. The evidence does **not** support "more specialist agents" as a fix by itself. Specialization helps when it adds *different* capability (different model, tools, data or a human). Copies of one model with different prompts add capacity, not breadth.
3. "One specialist per verb" bundles three separate ideas. Split them: a **role** (prompt and skill), a **service** (a shared tool gateway that owns a limit), and a **model choice** (which model family runs it). Each has different evidence.
4. Keep coordination a swappable Layer, start with a static routing table in Config, and measure before adding anything cleverer.

## 2. Taxonomy: the coordination patterns, in plain words

Three questions separate the patterns: **who decides** who does what (one boss, peers, a market, or the environment), **what is shared** (messages, a board, or the work itself), and **when the team is formed** (fixed in advance or built on the fly).

| # | Pattern (proper term) | Plain-words definition | Also called |
|---|---|---|---|
| 1 | **Single agent** | One agent does everything in one running context. The control group for every claim below. | SAS (single-agent system) |
| 2 | **Orchestrator-worker** | One lead agent splits the task, sends pieces to workers, and merges what comes back. The pieces are decided at run time. | centralized, hub-and-spoke, supervisor |
| 3 | **Hierarchy (tree of orchestrators)** | Orchestrator-worker, nested: workers can be orchestrators of their own workers. | tree of subagents, hierarchical |
| 4 | **Independent parallel** | Several agents do separate pieces (sectioning) or the same job (voting) and a program combines the results. They do not talk. | parallelization |
| 5 | **Decentralized peer-to-peer** | Agents message each other directly and settle by discussion or debate. | mesh, debate |
| 6 | **Blackboard** | Agents read and write one shared workspace. Nobody is told what to do; each acts when the board shows work it can help with. | shared board, global feed, shared memory (informal) |
| 7 | **Stigmergy** | Coordination through traces left in the environment. A worker's output *is* the signal that triggers the next worker. Like ants following scent trails. A blackboard where the board is the work product. | indirect coordination |
| 8 | **Market / contract net** | A manager announces a task (call for proposals), agents bid, the manager awards it to one, and that agent may subcontract. | auction, bidding |
| 9 | **Routing (capability dispatch)** | A classifier sends each input to the specialized handler that suits it. A table, a rule or a model can be the classifier. | router, dispatcher |
| 10 | **Mixture-of-Agents** | Several different models each answer; later layers see all earlier answers and refine them. | layered ensemble |
| 11 | **Pipeline (prompt chaining)** | A fixed sequence: each step's output is the next step's input. | sequential handoff |
| 12 | **Dynamic team formation** | The supervisor creates, removes or re-roles agents while the work runs, based on what is blocking progress. | evolving teams, ecology |

Two cross-cutting terms:
- **Specialization by capability** means giving different agents different strengths, tools or data. DeepMind calls the payoff "mosaic intelligence" (section 3).
- **Context sharing** is whether an agent sees the full working history of another or only a summary of it. Several sources below say lossy summaries between agents are a main failure point.

## 3. Evidence, pattern by pattern

### 3.1 The shared frame: competence versus coordination [T] [B]
- The DeepMind essay and paper (*Organizing Intelligence*, Imas, Koh, Legg, Oct 29 2026) separate **competence** (skill on a task) from **coordination** (how well productivity scales as you add workers). [T] https://institute.deepmind.com/essays/the-economics-of-intelligence/ and the PDF. Torian also bookmarked the thread [B] https://x.com/alexolegimas/status/2115822019518370172, https://x.com/alexolegimas/status/2118530679998677159 and a summary https://x.com/MTSlive/status/2115954345850400890.
- **Mosaic intelligence**: combine workers who are strong in different places and the team covers ground no member covers alone. In their human quiz of 100 people, pairs matched to cover each other's weak spots beat random pairs by 32%. [T] This is a result about people, not AI agents.
- The paper's claim for AI is that copies of one model are jagged (strong and weak) in similar places, so a copy "adds capacity without increasing breadth". It is a modelling claim; I found no measurement of it in the paper's text I read. It says nothing about models from different vendors, which may be jagged differently (MoA below is the closest evidence).
- The paper cites two empirical anchors: multi-agent LLM systems failed on 41-87% of tasks in a failure study (Cemri et al.; I checked the source, see 3.9), and uncoordinated swarms amplified upstream errors up to 17.2 times (Kim et al.; checked, see 3.2). [T]

### 3.2 Centralized, independent, decentralized, hybrid: the controlled comparison [N]
- Kim et al., *Towards a Science of Scaling Agent Systems* (Google Research and DeepMind; arXiv 2512.08296, blog Jan 28 2026): 260 configurations (the blog says 180), six benchmarks, three model families, five architectures (single, independent, centralized, decentralized, hybrid). [N]
  - Benefit depends on the task shape: **+80.8% on decomposable financial reasoning, -70.0% on sequential planning** versus a single agent. On sequential tasks every multi-agent variant lost 39-70% (blog).
  - **Capability ceiling:** when a single agent already scores above about 45%, adding agents gave negative returns.
  - **Tool tax:** tool-heavy tasks pay a growing coordination overhead.
  - **Error amplification:** independent agents amplified errors 17.2x; centralized coordination with validation contained it to 4.4x.
  - Their model picked the best architecture for 87% of held-out configurations. R² of the fit is only 0.373, so treat it as a guide, not a law.
- Reading for Naive: parallelize only decomposable work, and keep one validating bottleneck before aggregation.

### 3.3 Orchestrator-worker [N] [B]
- Anthropic's multi-agent research system: a lead agent with parallel subagents beat a single agent by 90.2% on their internal research eval. Token use explained 80% of the variance on BrowseComp; multi-agent systems used about 15x the tokens of chat. [N] https://www.anthropic.com/engineering/multi-agent-research-system
  - Their own warnings: tasks with shared context or many dependencies "are not a good fit"; most coding is less parallelizable than research; vague task text made subagents duplicate each other's searches; the lead ran subagents synchronously, so one slow subagent blocked everything.
  - Fix they report: have subagents write to a filesystem and pass back lightweight references, to avoid a "game of telephone".
- Anthropic, *Building effective agents* defines orchestrator-workers (subtasks decided at run time) versus parallelization (subtasks fixed in advance), and routing. [N] https://www.anthropic.com/engineering/building-effective-agents
- Microsoft's Magentic-One uses an Orchestrator that plans, tracks progress, re-plans, and directs specialized agents (web browser, file navigation, code). Agents can be added or removed without retuning. [N] arXiv 2411.04468
- Bookmarks in this pattern: dynamic workflows in Claude Code (https://x.com/_catwu/status/2060054180379689074), an orchestrator loop that wakes every five minutes (https://x.com/steipete/status/2064998499780084154), and Lauren Tan's "one chief of staff, many specialist bots" talk, reported second-hand (https://x.com/0xMortyx/status/2110418502439866765). [B] All three are product claims, not evaluations.

### 3.4 Hierarchy: the case against a single root [B]
- Cognition's *Don't Build Multi-Agents* (Jun 12 2025) argues two principles: share full agent traces, and remember that every action carries implicit decisions, so parallel subagents with unshared context make conflicting choices (their example: a game clone whose bird and background end up in different visual styles). [N] https://cognition.com/blog/dont-build-multi-agents This is an experience-based argument, not a benchmark.
- A bookmarked post makes a similar case with measurements on one 137k-token session: summaries between agents lose information, a forked "checkpoint" agent (identical context) cost more time and money than doing it alone, and splitting into fresh sessions or running in series was often better. Single-session numbers, self-reported. [B] https://x.com/Alezander9/status/2118517491798606140
- Another bookmark argues a swarm need not be a tree with a single root and proposes an "ecology of agents". No evidence given in the post. [B] https://x.com/0xDevShah/status/2121759242831159541

### 3.5 Blackboard and shared feed [T] [B] [N]
- **Ishaan Goyal's swarm experiments.** [T] https://x.com/IshaanGoyal05/status/2128989281297265098 (read in full, 9 posts)
  - Setup: a Reddit-style board with one global channel, team channels and optional DMs; 13 to 86 agents; 9 uncapped runs, 8 models, 3 tasks (CPython docs audit, rebuild Dulwich/Git, build a Lua interpreter).
  - With DMs on, little reached the global channel (2 of 73 posts on Dulwich; 3 of 30 on Lua). With DMs off, global posts rose to 61% and 48%.
  - DMs off versus the two DM-on runs: CPython tied at F1 1.000 and 23% fewer tokens; Dulwich 0.578 versus 0.565/0.514; Lua 0.951 versus 0.929/0.926 and 17% faster. Coordination share of tokens fell 35% to 21% (CPython) and 41% to 33% (Lua).
  - Still broken even with the global board: workers ran up to 192 tool calls without checking it (tunnel vision), posts took 6-26 minutes to get used, and every run had a straggler 3-13x slower than the median.
  - Caveats: few runs per condition, no confidence intervals shown, self-reported thread; the author says the full evals blog is "coming soon". Treat as a strong hint, not a settled result.
- **Follow-up (feed versus broadcast).** [T] [B] https://x.com/IshaanGoyal05/status/2130821580427243916 Past roughly 100 agents, broadcasting every post bloats context; a per-agent "For You" feed scored by a fast classifier gave same-or-better scores, 11-33% fewer tokens and 91% fewer notifications on CPython. Same caveats. He also resurfaced the argument against private DMs and hierarchical channels: https://x.com/IshaanGoyal05/status/2131110827264712997 [B]
- **Blackboard in LLM papers.** [N]
  - Han and Zhang, *Exploring Advanced LLM Multi-Agent Systems Based on Blackboard Architecture* (arXiv 2507.01701): agents are selected by what is on the board; best average among compared systems on knowledge and math sets, with fewer tokens.
  - Salemi et al., *LLM-based Multi-Agent Blackboard System for Information Discovery in Data Science* (Google, arXiv 2510.01285): a central agent posts requests, specialist agents volunteer. The point: the central agent no longer has to know each agent's expertise. 13-57% relative gain in end-to-end success over the best baseline on three benchmarks.
  - Neither paper tests a venture-scale system; both are small benchmarks.
- **Learned organizations on a shared board** [B]: General Reasoning's RLCR trained models as "agent organisations" sharing a message board and workspace and reports learned hierarchies, divisions of labor and added verifiers/testers. https://x.com/GenReasoning/status/2113590771722952908 (announcement; I did not read the report).
- **Memory side.** [X] The X agent found that Naive's knowledge layer already works as a verified shared memory, and ranked **multi-agent memory consistency** the top open problem. The paper behind that ranking is a position paper (I read the abstract: it names consistency the most pressing open challenge). [N] arXiv 2603.10062. A related bookmarked FAIR paper, Routed Continual Learning, reports that splitting memory into clusters chosen by an LLM router beat one global history when tasks are mixed, with sequential runs only, so parallel writers are untested. [B] https://x.com/dair_ai/status/2116548002617917603, arXiv 2610.38796 (abstract only).

### 3.6 Stigmergy [N]
- Term from Grassé (1959, termites): work leaves marks that trigger more work, with no planner and no direct messages. [N] (definition from Wikipedia; I did not read Grassé.)
- I found no controlled LLM-agent evidence for stigmergy as such; GitHub projects use the word, which I did not evaluate. Relevant mainly as a description of what Naive's records already do: an agent reacts to the state of records, not to a message.

### 3.7 Market / contract net [N]
- Introduced by Reid G. Smith in 1980: call for proposals, bids, award, result report; contractors can subcontract. Works well when agents are cooperative and truthful; with competing agents it becomes a marketplace. [N] (Wikipedia summary; original paper not read.)
- No LLM-agent benchmark evidence found in this pass. The idea matters when several providers can do the same job at different cost and speed.

### 3.8 Routing and mixture-of-agents [N] [B]
- Routing, per Anthropic: classify an input and send it to a specialized follow-up; works when categories are distinct and classification is accurate; examples include sending easy questions to cheaper models. [N]
- **Mixture-of-Agents** (Wang et al., arXiv 2406.04692): layered answers from several LLMs; reports a "collaborativeness" effect (a model improves when shown other models' answers, even weaker ones), and that responses from **different models** helped more than responses from the same model. Open-source-only MoA scored 65.1% on AlpacaEval 2.0 versus 57.5% for GPT-4 Omni. This is the only direct evidence I found that heterogeneity beats copies, on chat-quality benchmarks, not on venture work. [N]
- HarnessRouter (bookmark): one coordinator sends sub-tasks to separate harnesses (Claude Code, Codex and others), each with its own model and tools. Product post with a single anecdote. [B] https://x.com/_avichawla/status/2113954302901256597
- Evolving Agent Teams (bookmark): a supervisor re-forms the team around what blocks progress and keeps lessons in a shared memory; the post reports a GPU kernel 1.2x faster than FlashInfer and 36 of 47 workloads. (Post only; unverified against the paper.) [B] https://x.com/askalphaxiv/status/2117868635377332232
- A bookmark claims a swarm search model beats frontier models at 8x speed and 20x lower cost. Vendor claim, not verified. [B] https://x.com/maxrumpf/status/2122758430721204407

### 3.9 Why multi-agent systems fail: MAST [N] [T]
- Cemri et al., *Why Do Multi-Agent LLM Systems Fail?* (Berkeley, arXiv 2503.13657): 1,642 annotated traces across 7 frameworks; failure rates of 41% to 86.7%; **14 failure modes in 3 groups**: system design issues, inter-agent misalignment, task verification. [N] [T]
  - Design: disobey the task (11.8%), repeat steps (15.7%), not recognizing completion (12.4%).
  - Misalignment: mismatch between reasoning and action (13.2%), proceeding on wrong assumptions instead of asking (6.8%), task derailment (7.4%), withholding information (0.85%).
  - Verification: incomplete verification (8.2%), incorrect verification (9.1%).
  - Interventions: clearer role specifications gave +9.4% on ChatDev; giving the CEO agent the final say was one workflow fix; explicit verifiers helped but were "not a silver bullet".
- Reading: the common failures are about specifications, context loss between agents, and weak verification. Few are about "not enough specialists".

### 3.10 State-machine checking of coordination [X]
- The X agent's Nov 7 position (about transcript position 45) only listed bookmarked TLA+/state-machine posts (poteto's model-checking overview and /statechart, Shaw's TLA+ to Quint workflow, Veil, an "Agent State Machines" article it could not read in full). The deep-research run it started failed because Parallel was not set up. **So that section holds links, not findings.** I did not follow those links.
- Its Nov 24 ranking (positions 60-67) is richer: five open problems, led by multi-agent memory consistency, noting today's runs take the venture lock one at a time and the TLA+ model (WriteChain) covers a single writer.

## 4. Fit to Naive

| Naive piece | Closest pattern | What the evidence says about it |
|---|---|---|
| Hierarchy id: X.0 orchestrates, workers at L4/L5 | Orchestrator-worker / hierarchy (2, 3) | Matches the centralized setup that contained errors best (17.2x to 4.4x). Risk: lossy summaries between levels (Cognition, MAST). Pass rows and references, not prose. |
| L3 process commits once through its L2 writer; activities are pure | Orchestrator-worker with a single validating bottleneck | Same as above. The single writer also removes the memory-consistency problem the X agent ranked first, *inside* a process. Between L3s of one L2, commits queue at the writer; commits are small, so this is cheap. |
| Blackboard of venture records, no private messages | Blackboard (6), stigmergy (7) | Backed by the shared-feed results (3.5) and by the argument that private channels create "basins" where knowledge pools. Not yet tested at venture scale; Naive's agent count is far below the 100 where broadcast breaks. |
| Typed handoff records | Pipeline plus blackboard | Typed records address the "vague task" and "withheld information" failures. Handoffs should stay visible to all, not become private. |
| Pinned snapshots | Not a coordination pattern; a consistency tool | Prevents siblings from reading different versions of one input. The nearest evidence is Cognition's "conflicting implicit decisions", which pins reduce but do not remove. |
| Per-resource semaphores, one executor pool | Capacity control, not a coordination pattern | Answers the straggler and runaway-cost evidence (Ishaan's 192-call workers; Anthropic's 15x tokens). BudgetExceeded as a typed error matches the "scale effort to the task" lesson. |
| Verb routing in the executor Layer | Routing (9), optionally contract net (8) | Routing works when classes are distinct and cheaply decided. A verb on a PCF element is a free, deterministic label, which is the easy case. |
| Swarm copies and verifiers attach to an element | Independent parallel (4) / voting | Copies add capacity and, when independent and unchecked, can amplify errors (17.2x). Pair copies with a verifier or a merge check. |
| Torian accountable, no portfolio leads | Human at the top of a hierarchy | DeepMind's model says coordinators (managers) earn their keep by raising team output, but that is a model of human firms. No evidence here either way for one person supervising an agent hierarchy. |

## 5. Verb specialization: an assessment of "one specialist per verb or resource"

**Terminology.** Your idea mixes three things. I suggest using three words:
- **Role**: a prompt and skill set tuned for a kind of work (for example, "assessor").
- **Service**: a shared gateway that owns a resource and its limits (for example, the web-search service with its cache and rate limit).
- **Provider**: the actual thing that does the work: a model, a tool, or a person.

### 5.1 Breadth versus capacity (DeepMind point)
- Mosaic breadth comes from **different** capability. Same model, different prompt is a role, and the DeepMind paper's claim is that copies of one model overlap in what they are bad at, so a role change on one model should not be expected to add breadth.
- What roles *can* buy, per the sources: clearer specifications (MAST: +9.4% from better role text), focused context and tools (Anthropic: separate context windows add parallel reasoning capacity; Cognition warns it costs shared context).
- Real breadth in Naive comes from: another model family (MoA evidence), another tool or data source (web versus internal records), a verifier that did not write the work, or a person. Those are provider choices, not verb choices.
- Copies add capacity, which is exactly what a bottleneck needs. So capacity (more copies) and breadth (different providers) answer different problems. Don't expect one specialist to deliver both.

### 5.2 Is "one web specialist" a good idea?
- **As a service, yes.** One owner for web search gives one cache, de-duplication, rate limit, citation format and audit trail. Anthropic saw subagents repeat identical searches; a shared cache fixes that cheaply. It also fits "only the web researcher touches the web".
- **As the thinking agent, be careful.** If an activity must ask a search specialist in prose, that is the lossy-summary handoff the sources warn about. The activity knows the context (what question it is answering, which evidence it already has). Recommended split: the activity writes the query and reads the results; the service executes, caches, limits and records the evidence. For breadth-first questions (many independent sub-questions), a typed request to a researcher worker can work, as in Anthropic's research system, if the request has a fixed schema (question, scope, sources, output shape) instead of free prose.
- The "verb equals specialist" mapping is a guess. Several PCF verbs (identify, analyze, assess, define) probably describe how an answer is *used*, not which resource is touched. A verb like "identify" may or may not need the web. I have not tabulated the scaffold's verbs; that is the first test (section 7).

### 5.3 Bottleneck risk
- One specialist instance serializes work (head-of-line blocking) and is a single point of failure. Anthropic's synchronous lead and Ishaan's stragglers (3-13x median) are the same effect.
- Mitigations from the sources: pool of identical copies behind one semaphore; asynchronous execution (Anthropic lists it as future work); a straggler timeout that returns a typed error; checkpointed journal so a retry reuses finished work (already in the Workflow design).
- The executor design already does most of this. The change is to define "specialist" as a **pool plus a limit**, not a single agent.

### 5.4 How routing would work
1. **Static table** in Config: element verb to capability class to provider pool. Deterministic and reviewable, which fits how Naive keeps "code decides, no model" at the router. Cost: someone writes and maintains the table.
2. **LLM router** (Anthropic routing, FAIR's Routed CL): needed only if verbs don't determine the resource. Cost: another model call and a new failure mode (misrouting).
3. **Contract net / bids**: several providers per capability bid on cost and speed. Worth it only when providers genuinely differ in price or latency. No LLM-agent benchmark found.
4. **Blackboard volunteering** (Salemi et al.): workers claim work from the board. Removes the central need to know each worker's skill, which matters at scale; it is the least predictable, and the hardest to make idempotent against the journaled commit.
- All four fit as different Layers providing the executor service. That reversibility is the main strength of the current design.

## 6. Recommendation

1. **Keep the structure.** Orchestrator-worker by hierarchy for control, blackboard of typed records for information, one validating bottleneck (the L3 merge and seal) before commit. Every comparison I found favors it over peer-to-peer or independent swarms, with the venture-scale caveat.
2. **Define a "specialist" as a capability provider**: tools plus context plus model choice plus a pooled limit. Roles are prompts inside that. Don't treat one verb as one agent.
3. **Make web search a service**, with cache, de-duplication, rate limit and evidence record. Activities keep query judgement. Allow a typed research-request worker only for breadth-first questions.
4. **Start routing with a static verb-to-capability table.** Add an LLM router or bidding only when a measured miss justifies it.
5. **Buy breadth with different providers**: independent verifiers, and where it matters, a second model family for assess and verify steps. Use plain copies only for capacity.
6. **Parallelize only independent siblings.** Run dependent steps in sequence, passing full row values and provenance references, not summaries.
7. **Measure coordination from day one**: share of tokens spent on coordination, duplicated work, straggler ratio, error caught at seal. Because the strategy is a Layer, run two strategies on the same process and compare. The dogfood run of 1.1.1 is the natural first test.

## 7. Decisions still open (each with my recommended answer)

| # | Decision | Recommended answer |
|---|---|---|
| D1 | Coordination strategy for v1 | Static capability table in Config. No router model, no bidding. Revisit after the first measurements. |
| D2 | What "specialist" means | Capability provider = tools + context + model choice + pooled limit. Not one agent per verb. |
| D3 | Who owns web search | A shared search service (cache, dedupe, limit, evidence). Activities write queries and read results. Typed research worker optional for breadth-first questions. |
| D4 | Board visibility | All records and handoffs readable by every L3 (through pins); no private channels. Add a relevance feed only if agent count grows toward 100. |
| D5 | Parallel versus sequential edges | Declare dependencies on elements; parallelize only independent siblings; pass values, not summaries. |
| D6 | Where verification sits | Independent verifier at seal for each process; second model family for assess and verify when breadth matters. Matches your standing verifier rule. |
| D7 | Straggler and failure policy | Per-activity timeout returning a typed error; retry reuses the journal; pool of copies per capability. |
| D8 | Proof and metrics | Model the executor (semaphore never exceeded, budget terminal, routing total, idempotent commit) in TLA+ or Quint as the X agent suggested; log the four coordination metrics. |

First test to run before D1 and D3: tabulate every verb in the scaffold and mark which resources each element touches. If verbs cleanly predict resources, a verb table is enough. If not, D1 needs a different key.

## 8. What I could not verify

- Tweet-only claims were read in the post, not in the papers: Evolving Agent Teams numbers, RLCR results, SID-2, HarnessRouter test, Routed Continual Learning numbers, "Loop Engineering" PDF (not cited above). Treat as leads.
- Ishaan Goyal's results come from his threads; the full evaluation blog was not out in the sources I could read, and the repo was not inspected.
- I used Wikipedia for contract net and stigmergy, and did not read Smith (1980), Grassé (1959) or Hearsay-II (the original blackboard system). Nothing here depends on their details.
- DeepMind's citations to Ord (2026) and Bertalanic and Fortuna (2026) were not checked.
- The X agent's Nov 7 section holds links without findings (its research run failed to start). The agent called arXiv 2611.05753 "Cook's" paper; the page lists other authors (Miracle, Georgiou, Okoth at Robin Inc.), so I cite it by title only.
- I did not re-read the Naive repo or the scaffold; the design facts come from the discussion summary supplied with this task.
