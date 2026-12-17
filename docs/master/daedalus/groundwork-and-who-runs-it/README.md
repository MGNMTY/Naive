# Groundwork and who runs it

Up: [Daedalus](../README.md)

Two questions about the [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) processes were settled on Torian's delegation on 2026-12-17 at 10:26Z, and both are flagged for his review: in what order the work happens ([EE-407](../../../decisions/EE-407.json)), and which processes Daedalus runs as programs rather than people ([EE-408](../../../decisions/EE-408.json)). The index that gives each process a record and one home lives in [standards coverage](../standards-coverage/README.md); this page says what the processes mean for the order of our own work.

## The order of events

The groundwork is [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)'s organizational project-enabling processes. They are what an organization puts in place before any single idea is worked, and they are exactly what a build kit is for.

| Process | 15288 id | What Daedalus puts in place |
|---|---|---|
| Life cycle model management | 6.2.1 | the build method: ground, sketch, agree, build, verify, ship ([the build method as a program](../build-method-program/README.md)) |
| Infrastructure management | 6.2.2 | the repository layout, the checks, the CI jobs, the release pin and the health run ([testing and releases](../testing-and-releases/README.md)) |
| Knowledge management | 6.2.6 | the master design, the decision log, the standards index and the term engine |
| Portfolio management | 6.2.3 | the roadmap and its items ([roadmap state](../../D12-roadmap-state/README.md)) |
| Quality management | 6.2.5 | the standard for a complete architecture, and how each part is made good ([the architecture standard](../architecture-standard/README.md)) |

Only once an idea has groundwork under it do the technical processes run on that idea, purpose first: business or mission analysis, stakeholder needs and requirements, system requirements, architecture definition, design definition, implementation, integration, verification, transition, validation, then operation and maintenance.

Groundwork is built as a walking skeleton. Each groundwork process is taken only as far as the first named consumer needs it, and never further. A capability built past that line is not groundwork, it is inventory, and the named first consumer rule in [Daedalus's candidate checks](../README.md#candidate-checks) is what will say so: every capability names the idea, view or roadmap item that uses it first, and readiness counts only real use.

```mermaid
flowchart LR
  g["Groundwork: the organizational project-enabling processes"]
  i1["Idea 1: the technical processes, purpose first"]
  i2["Idea 2: the technical processes, purpose first"]
  g --> i1
  g --> i2
  i1 -- "is the first named consumer" --> c["Just enough, and no further"]
  c -- "pulls" --> g
```

## Who runs which process

Code decides, and only a person settles what is a person's. An agent drafts, and an agent never decides.

### Daedalus runs these as programs

| Process | 15288 id | How |
|---|---|---|
| Configuration management | 6.3.5 | the architecture graph, the placement check, the release pin, one authoritative source per item |
| Information management | 6.3.6 | the master design on main, the decision log, the docs claims check |
| Measurement | 6.3.7 | roadmap state, the coverage counts, the shrink-only baselines |
| Quality assurance | 6.3.8 | the checks, the gates and the canary corpus |
| Verification | 6.4.9 | the acceptance tests, the models and the preflight |
| Project assessment and control | 6.3.2 | only the parts a rule settles: whether an item is ready, whether a build is green, whether a claim is held |

### People own these

| Process | 15288 id | What only a person settles |
|---|---|---|
| Acquisition and supply | 6.1.1, 6.1.2 | every agreement with a party outside the box |
| Decision management | 6.3.3 | the determination itself. A program may frame the options and record the rationale |
| Risk management | 6.3.4 | accepting a risk |
| Portfolio management | 6.2.3 | which ideas get the capital and the attention |
| Human resource management | 6.2.4 | who works here, and what they are asked to do |
| Validation | 6.4.11 | accepting that the built thing is the right thing |
| Business or mission analysis | 6.4.1 | the judgment in it. A program gathers the evidence for it |

The split is not a split of convenience. A process goes to Daedalus when a rule decides it, so the same inputs always give the same answer, and it stays with a person when the answer rests on what we are willing to accept.

### Plan is general, its computation is binding-specific

Project planning (6.3.1) is a general process. Every entity of interest has a plan, and the plan is what is desired minus what is actual. How that difference is computed is not general. In the software binding it is read off the architecture graph and the roadmap items. In a physical binding it is read off a bill of materials and a work order. So the plan belongs to [the general metamodel](../architecture-standard/README.md#the-general-metamodel) and its computation belongs to [the binding](../architecture-standard/README.md#bindings-software-and-physical).

## Open work

- The program that performs any of these processes is not built. Today the checks run as scripts and agents follow the method as prose, and nothing holds the order ([the build method as a program](../build-method-program/README.md), roadmap item `daedalus-method-program`).
- The 15288 index that gives each process above a record, a home and a source is not built ([standards coverage](../standards-coverage/README.md), roadmap item `daedalus-standards-coverage`). The ids and titles here come from free sources and a person has not yet checked them against the text.
