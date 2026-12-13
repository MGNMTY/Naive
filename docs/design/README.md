# Design

Up: [Naive](../../README.md)

## What this is

Dated designs, handoffs, and the reports of checked models. A dated design records what was true when it was written. The living docs are the READMEs, `AGENTS.md`, and each `SKILL.md`.

This index lists 80 files: 68 dated designs, 0 handoffs, and 12 model reports.

```mermaid
flowchart TD
  Index[docs/design index] --> Handoffs
  Index --> Dated[Dated designs by month]
  Index --> Models[Checked models]
```

## Where things are

### December 2026

- 2026-12-13 [Concurrency and coordination](./CONCURRENCY_COORDINATION_2026-12-13.md)
- 2026-12-13 [The interface: decision queue, batches and plan view](./DECISION_QUEUE_INTERFACE_2026-12-13.md)
- 2026-12-13 [Initiative phases, raw sources and the event log](./PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.md)
- 2026-12-12 [Discovery exit requirements, derived](./DISCOVERY_EXIT_DERIVATION_2026-12-12.md)
- 2026-12-12 [Effect types for 1.1.1](./EFFECT_TYPES_1_1_1_2026-12-12.md)
- 2026-12-12 [1.1.1 inputs, five steps](./INPUTS_1_1_1_2026-12-12.md)
- 2026-12-12 [Process dependencies](./PROCESS_DEPENDENCIES_2026-12-12.md)
- 2026-12-12 [1.1.1 scaffold: schema, empty instances, checker](./SCAFFOLD_1_1_1_2026-12-12.md)
- 2026-12-12 [Retired diagrams for the 1.1.1 scaffold](./retired/README.md)
- 2026-12-11 [APQC 1.1 pilot: element contracts, ports and the gap checker](./APQC_1_1_PILOT_2026-12-11.md)
- 2026-12-09 [The dynamic knowledge layer](./DYNAMIC_KNOWLEDGE_LAYER_2026-12-09.md)
- 2026-12-09 [One engine, many graphs](./MONOREPO_LAYOUT_2026-12-09.md)
- 2026-12-08 [A publish that deploys, 2026-12-08](./PUBLISH_THAT_DEPLOYS_2026-12-08.md)
- 2026-12-08 [Naive's missing record types: the full list](./RECORD_TYPES_2026-12-08.md)
- 2026-12-08 [Signed identity for persons and workers](./SIGNED_IDENTITY_2026-12-08.md)
- 2026-12-07 [Naive's judge on Effect's DecisionModel](./JUDGE_ON_DECISION_MODEL_2026-12-07.md)
- 2026-12-07 [Workflows as Effect programs: the pilot on competitor review](./WORKFLOWS_AS_EFFECT_PROGRAMS_2026-12-07.md)
- 2026-12-06 [Naive's industrial stack: what Naive builds, what it integrates, and the node kinds between them](./INDUSTRIAL_STACK_2026-12-06.md)
- 2026-12-06 [Industrial stack: multi-PR plan](./INDUSTRIAL_STACK_PLAN_2026-12-06.md)
- 2026-12-06 [The plugin as the front door, and the business folder a person sees](./PLUGIN_SETUP_AND_BUSINESS_FOLDER_2026-12-06.md)
- 2026-12-04 [Element anatomy](./ELEMENT_ANATOMY_2026-12-04.md)
- 2026-12-03 [Chart of accounts](./CHART_OF_ACCOUNTS_2026-12-03.md)
- 2026-12-03 [A venture in a box](./VENTURE_IN_A_BOX_2026-12-03.md)
- 2026-12-01 [Naive across the agent stack](./AGENT_STACK_2026-12-01.md)
- 2026-12-01 [Business documents from records](./BUSINESS_DOCUMENTS_2026-12-01.md)
- 2026-12-01 [Strategy building blocks](./STRATEGY_BUILDING_BLOCKS_2026-12-01.md)

### November 2026

- 2026-11-30 [Build or integrate: which business systems Naive builds and which it connects](./BUILD_OR_INTEGRATE_2026-11-30.md)
- 2026-11-30 [Idea generator: building an idea step by step](./IDEA_GENERATOR_2026-11-30.md)
- 2026-11-30 [Layer inventory of Naive (evidence for the top-down reorganization)](./LAYER_INVENTORY_2026-11-30.md)
- 2026-11-30 [Phases, subphases, checkpoints and exit playbooks](./PHASES_SUBPHASES_AND_PLAYBOOKS_2026-11-30.md)
- 2026-11-30 [Build plan: subphases, checkpoints, capabilities and exit playbooks](./PHASES_SUBPHASES_BUILD_PLAN_2026-11-30.md)
- 2026-11-30 [Top-down reorganization: a composable ERP on a version-controlled record store](./TOP_DOWN_REORGANIZATION_2026-11-30.md)
- 2026-11-30 [The workspace as GitHub for a business's knowledge work](./WORKSPACE_KNOWLEDGE_REPOSITORIES_2026-11-30.md)
- 2026-11-29 [Makers: target, baseline and gap](./MAKERS_TARGET_BASELINE_GAP_2026-11-29.md)
- 2026-11-28 [Jev in Naive: where a classifier replaces generation](./JEV_IN_NAIVE_2026-11-28.md)
- 2026-11-28 [Roles as agents, linked to the PCF](./ROLES_AS_AGENTS_2026-11-28.md)
- 2026-11-27 [Feature reports](./FEATURE_REPORTS_2026-11-27.md)
- 2026-11-27 [Proving work was done, not taking an agent's word for it](./PROVING_WORK_2026-11-27.md)
- 2026-11-26 [Bets: strategy claims written the way requirements are written](./BETS_2026-11-26.md)
- 2026-11-26 [Hooks and loops across the 13 functions](./HOOKS_AND_LOOPS_2026-11-26.md)
- 2026-11-26 [Observed ventures in Naive: claims, relations, sources, cards, refresh and evals](./OBSERVED_VENTURES_2026-11-26.md)
- 2026-11-26 [Observed ventures (EE-193)](./OBSERVED_VENTURE_ACTOR_2026-11-26.md)
- 2026-11-26 [Pre-registration: the durable object that comes before the strategy documents](./PRE_REGISTRATION_2026-11-26.md)
- 2026-11-26 [The customer problem hierarchy](./PROBLEM_HIERARCHY_2026-11-26.md)
- 2026-11-26 [Simulating businesses end to end](./SIMULATION_2026-11-26.md)
- 2026-11-26 [Skipped work and temporary specialists](./SKIPPED_WORK_AND_SPECIALISTS_2026-11-26.md)
- 2026-11-25 [Offline sync between a working copy and a business store](./OFFLINE_SYNC_2026-11-25.md)
- 2026-11-22 [Phase gate strength](./PHASE_GATE_STRENGTH_2026-11-22.md)
- 2026-11-22 [TypeScript everywhere and ventures that run on Effect](./TYPESCRIPT_AND_EFFECT_RUNTIME_2026-11-22.md)
- 2026-11-22 [The Venture Anatomy Matrix](./VENTURE_ANATOMY_MATRIX_2026-11-22.md)
- 2026-11-09 [Raw capture and triage](./RAW_TRIAGE_2026-11-09.md)
- 2026-11-08 [Lead agents](./LEAD_AGENTS_2026-11-08.md)
- 2026-11-07 [Running Naive on a hosted store](./HOSTED_WORKING_COPY_2026-11-07.md)
- 2026-11-07 [Signal detection in Naive](./SIGNAL_DETECTION_2026-11-07.md)
- 2026-11-06 [Autoresearch over venture records](./AUTORESEARCH_RECORDS_2026-11-06.md)
- 2026-11-06 [Signal library](./SIGNAL_LIBRARY_2026-11-06.md)
- 2026-11-05 [Extracting the record types: packages/records](./MONOREPO_RECORDS_PACKAGE_2026-11-05.md)
- 2026-11-05 [Breaking the import cycle: the router inversion](./MONOREPO_ROUTER_INVERSION_2026-11-05.md)
- 2026-11-05 [Naive: its own repository, its layout and the refactor plan](./NAIVE_LAYOUT_2026-11-05.md)
- 2026-11-04 [Naive ontology core, with one winner for each of four parts](./ONTOLOGY_CORE_2026-11-04.md)
- 2026-11-02 [Naive ontology layers: metamodel, upper ontology, catalog](./ONTOLOGY_LAYERS_2026-11-02.md)
- 2026-11-02 [What "precog" should mean in the Naive ontology](./PRECOG_DEFINITION_2026-11-02.md)
- 2026-11-02 [Standing-rule learning: what the proofs say](./STANDING_RULE_LEARNING_2026-11-02.md)
- 2026-11-02 [Naive glossary term labels: scope, origin, grade and designation](./TERM_LABELS_2026-11-02.md)
- 2026-11-01 [Naive, one system at a time](./NAIVE_SYSTEMS_2026-11-01.md)

### October 2026

- 2026-10-28 [NAIVE_NEXTJS_TRANSLATION_2026-10-28.md](./NAIVE_NEXTJS_TRANSLATION_2026-10-28.md)
- 2026-10-27 [Layers, kits and the master schema](./LAYERS_AND_KITS_2026-10-27.md)
- 2026-10-27 [Ventures](./VENTURES_2026-10-27.md)

### Checked models

- [Business](./models/audit-2026-12-06/business.report.md)
- [DocRung](./models/audit-2026-12-06/docrung.report.md)
- [Session](./models/headless-harness/report-Session.md)
- [Session](./models/headless-harness/report-SessionLose.md)
- [Session](./models/headless-harness/report-SessionNoDrain.md)
- [Recipe model](./models/recipe/README.md)
- [Recipe: TLC reports](./models/recipe/report.md)
- [Run](./models/workflows-as-effect/report-fixed.md)
- [Reason](./models/workflows-as-effect/report-reason.md)
- [RunPlus](./models/workflows-as-effect/report-runplus-nokey.md)
- [RunPlus](./models/workflows-as-effect/report-runplus.md)
- [Run](./models/workflows-as-effect/report-shipped.md)

## Run and test

- `node scripts/design-index.ts` rewrites this page from each file's title and date.
- `node scripts/design-index.ts --check` exits 1 when this page is not that render.

## How it connects

- Called by: a person regenerating the index after a design is added.
- Calls: nothing. The page is a list of links.
