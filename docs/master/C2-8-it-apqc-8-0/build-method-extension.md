# IT: the build-method extension

Up: [the IT view](README.md)

Daedalus's own part of the master design is [docs/master/daedalus](../daedalus/README.md) (EE-392). This section becomes a pointer to it in roadmap item `daedalus-part`.

Designed 2026-12-16 to 17 and decided by Torian on cards (00:20Z to 01:25Z); recorded on main 2026-12-17. It changed on 2026-12-22, after Torian's yes of 2026-12-17: git is an outside system ([EE-520](../../decisions/EE-520.json)). It is the model (M1) of how a business develops and maintains software: APQC 8.5.2 to 8.5.4 (lifecycle, architecture, creation). The Naive platform offers it as a first-party extension ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)) with the GitHub connector, so only a business that builds software switches it on. Its Effect binding, models and runtime views are in [D14](../D14-the-build-method-in-effect/README.md). Not built.

## The architecture as a stateful graph

- **Desired state.** The business's architecture record (8.2.3 enterprise architecture) declares, view by view, the modules that realize each view and the zone of each.
- **Actual state.** The folders in the business's repository, as the merges observed through the GitHub connection report them.
- **The difference is the plan.** Every node's state is derived from the two on every read. The nodes not done, ordered by their dependencies, are the build plan.
- **The graph is the index.** Every module folder is a node, and every node has its folder.
- **Git is an outside system** ([EE-520](../../decisions/EE-520.json)). It holds the code, as a bank holds a balance. A merge enters through the door as an observation carrying its commit id, and Daedalus's states replay from its own timeline like every other product's. A regular comparison with git admits a merge that was never reported, and the commit id keeps one from being admitted twice.

```mermaid
sequenceDiagram
  participant G as Git (outside)
  participant D as Door
  participant T as Daedalus's timeline
  participant K as Replay
  G->>D: merge observed, with its commit id
  D->>T: admit, unless that commit id is already there
  Note over G,D: a report can be lost
  D->>G: regular comparison, main's commits against the timeline
  G-->>D: a commit the timeline lacks
  D->>T: admit it late, with the time it merged and the time it was seen
  K->>T: read the timeline
  K-->>K: module, view and check states
```


The node kinds, none with a stored state:

| Kind | States | Reads |
|---|---|---|
| view | undesigned, designed, verified, built, done | its status header and open not-built lines |
| module | absent, declared, scaffolded, built, misplaced, orphan | the view that declares it, the folder tree, the builds merged |
| build | as D11 | as D11 |
| claim | as D11 | as D11 |
| roadmap-item | as D12 | as D12, plus modules |
| decision | gains a gate: in force only when every check it requires passes, or it is marked as needing judgment with an example of the failure | its record and its checks |
| standard | recorded, checked, unchecked | its catalog record |
| check | written, registered, required, failing | the test steps, the required checks, the last run |

The edges:
- a view contains the modules it declares;
- a module **realizes** its view (decided 00:23Z);
- a decision requires its check;
- a build binds the modules it changes;
- roadmap items follow each other.

`realizes` is the one new edge kind. When the view changes, the module goes stale. When the view is deleted, the module is orphaned. It is declared only. No existing edge kind does both.

**Placement.** Each module folder holds a small manifest naming the view or element it realizes and its zone (decided 00:23Z). A module is any folder that has, or must have, a README (00:25Z). The zones are product, company and tools (00:24Z). The check walks every folder and never trusts a hand-kept list. A folder no view declares is an orphan, and a folder away from its declared place is misplaced. Both fail. The root is the graph, not a module, and holds only the three zone folders and a fixed list of folders and files outside the graph (`docs/`, `.github/`, `.claude/`, `.claude-plugin/`, root config files and root entry scripts). That list fails closed: a root file it does not name fails, and it may only shrink (EE-361).

**Our own repository** is one business's instance. Its modules, its zones and the move of the roles that work on it into the company zone are facts about our business. They live with our company's records, not in this view.

## What a complete architecture, view and build spec contain

- **Architecture:** arc42's 12 sections (adopted 00:56Z), each mapped to the view that holds it. Four are open: the stack register, the partition, the cross-cutting concepts that have no home (errors, logging, accessibility), and per-view quality targets.
- **The stack register** (00:56Z): one record naming every language, runtime and library, with its version, purpose, owning view, standard and status. A check fails when the package manifests name something the register doesn't.
- **A view** fills 13 fixed sections (00:57Z): header; stakeholders and concerns; the design; partition; interfaces by contract id and version; records and kinds; runtime view; models; quality targets; standards by catalog id; decisions with their enforcers; gap table; open work with owners. Each section is answered, not applicable with a reason, or open with an owner. Today's gaps go into a baseline that may only shrink. Built: [`check-view-sections.ts`](../../../packages/daedalus/src/checks/check-view-sections.ts) finds each section by its heading and fails on a missing or empty one; today's misses are listed per view in [`view-sections.json`](../../../packages/daedalus/src/checks/view-sections/). Whether a section is answered, not applicable with a reason, or open with an owner is read by a person. EE-406 replaced this list with the 13 sections of the architecture standard, and the check now reads that list and the eight aspects of each side ([the 13 sections of a complete view](../daedalus/architecture-standard/README.md)).
- **A build spec** is a slice of one view. Every field is drawn from the view, so the spec adds no new facts. It is pinned to the view's version, and the build's merge commit deletes it (00:57Z). Once built, the code and its README are the source of truth.
- **Quality** follows ISO/IEC 25010 (01:20Z). The characteristic and its target sit in the platform-independent views. The measure sits in the binding view for each technology. Each stack line carries its technology's default measures, and each product sets its own targets.

## How each part is made good, not only present (decided 01:25Z)

Each part of the architecture names:
1. its standard, where the field already lists the edge cases (WCAG 2.2 for interfaces, [OWASP ASVS](ref:owasp-asvs) for security, ISO/IEC 25010 for quality);
2. its fitness functions, run as checks;
3. its edge cases as states of a statechart, so a model check finds the missing ones;
4. a rule that every review miss becomes a new check.

Curated outside skills are listed per part, like standards. They are prompt text for single generate steps only, and they never decide whether work is good.
