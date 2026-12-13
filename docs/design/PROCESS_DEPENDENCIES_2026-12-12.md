# Process dependencies

Date: Saturday, Dec 12, 2026. Status: applied in `packages/apqc-scaffold/engine/graph.ts`. The Discovery exit list is derived beside it: [DISCOVERY_EXIT_DERIVATION_2026-12-12.md](DISCOVERY_EXIT_DERIVATION_2026-12-12.md). How those ready children run together is [CONCURRENCY_COORDINATION_2026-12-13.md](CONCURRENCY_COORDINATION_2026-12-13.md).

Order between processes comes only from data dependencies. There is no precedence list. A start input is satisfied by a draft. Sealing still needs every seal input sealed, which is checker rule C37. A cycle in the start graph is C39. A cycle in the seal graph is C40. A writer id ending in `@prior` is an earlier round's sealed baseline, a different record, and not an edge.

```mermaid
flowchart LR
  Seeds[Founder seeds] -->|start, draft is enough| Ready[Ready set]
  Ready -->|start edges| Later[Processes that wait]
  Later -->|seal edges| Sealed[Baseline]
  Gate[discovery/d5, a person] -->|start| Next[Next phase, including 1.2]
```

## Decisions

1. Start edges and seal edges are the only order. `inputs.ts` and the process declarations in `graph.ts` are the edges.
2. A draft satisfies start. C37 still checks only inputs whose need is seal.
3. Every cycle is a checker error. There is no escape hatch. `3.1.1.2` seal-reads `1.1.2/customer-needs@prior` from `1.1.2@prior`, so a later ICP round is not a cycle.
4. A phase gate is a decision a person writes (`discovery/d5`: go, recycle or stop). Every process mapped to the next phase reads it as a start input. Phases, in order, are discovery, validation, beachhead, scale, platform. Phases add no other ordering. 1.2 is validation and beachhead, so it start-reads `discovery/d5`.
5. A start input sets scope: what offering, which customer or industry, or where. For 1.1.1 the start inputs are `3.2/offering` and `3.1/icp`. The other seven inputs are seal. Jurisdictions is seal, because that instruction is explicit for 1.1.1. C42 refuses a start input that does not match that shape and is not listed in `START_REASONS`. The two reasons are the mission seed on 1.1.4 and the previous gate on 1.2.
6. Seeds are founder drafts of ordinary records, with founder provenance and an agent-assigned confidence. The seed ids are `1.1/mission`, `3.2/offering` and `3.1/icp`. An entry process is one whose every start input is a seed, or one with no start inputs. The ready set is the processes whose start inputs exist. It is computed on each read and stored nowhere. With only the mission, 1.1.4 and 2.2.1 are ready. 1.1.1 is not, because it still needs the offering and the ICP. 1.1.2, 3.1.1.2 and 3.2.1 are entry processes and are not ready. 1.2 is not an entry process.
7. The ICP is `3.1/icp`, written by 3.1.1.2 Identify market segments. The pointer owner is L2 3.1. 1.2 writes a separate `1.2/target-segment` and seal-reads the ICP. 1.1.2 writes `1.1.2/customer-needs` and start-reads the ICP.
8. Discovery mapping: 1.1.4 frames the venture, 2.2.1 writes the problem, 3.1.1 writes the customer, 1.1.1 writes the alternatives, 1.1.2 writes customer needs, and 3.2.1 writes the offering because question 3 needs it. 1.2 is not Discovery.
9. Each 1.1.1 element module exports `read`, `write` and `run` from `activity(element)`. The verb is the function, the noun is the record id, and the adjective is draft. The bodies return a draft. An undeclared read and an undeclared write fail `tsc`. There is no grammar parser.

C41 refuses a start input whose writer is mapped to a later phase than the reader. An unmapped writer does not fail that rule.

`npm run ready-set -w @naive/engine` prints the Nike ready set and the derived exit rows. Diagram: PROCESS_DEPENDENCIES_2026-12-12.png in this folder. The scaffold landing is [SCAFFOLD_1_1_1_2026-12-12.md](SCAFFOLD_1_1_1_2026-12-12.md).
