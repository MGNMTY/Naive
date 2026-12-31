# Physical realization ports

Up: [Daedalus](../README.md)

Daedalus designs, simulates, plans and tracks physical systems as well as software. We build the driven ports from open standards, and existing vendors plug in as adapters through registry data ([EE-373](../../../decisions/EE-373.json), [EE-423](../../../decisions/EE-423.json)). We build a tool or dependency ourselves only where a recorded gap shows that no vendor fills it, in which case we act as a vendor to the ecosystem.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel and hexagonal driven-port boundary, with Effect service-port bindings in the white box |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Naive platform; black box independent of the Effect platform and any vendor product; white box specific to the Effect platform and `packages/daedalus` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition (eight roles and standard catalog stubs exist; port contracts and adapters are not built) |
| Verification method | analysis: [models/driven-port](../models/driven-port/README.md) (TLC holds on `design.cfg`; 3 bug configs break), [models/vendor-fact](../models/vendor-fact/README.md) and [models/recommendation](../models/recommendation/README.md) |
| Evidence | [DrivenPort.tla](../models/driven-port/DrivenPort.tla), [VendorFact.tla](../models/vendor-fact/VendorFact.tla), [Recommendation.tla](../models/recommendation/Recommendation.tla), [`docs/master/roadmap/items/physical-realization-ports.json`](../../roadmap/items/physical-realization-ports.json) |
| Encoded as schema | partial (seven standard catalog records exist in `packages/naive/src/terms/standards/` with `checked: null`; the eight driven-port contracts and vendor registry schema are not built) |
| Implemented | not built (roadmap item `physical-realization-ports` designs the eight port contracts; no adapter is built until a real user needs one) |
| Sources | [EE-373](../../../decisions/EE-373.json), [EE-406](../../../decisions/EE-406.json), [EE-423](../../../decisions/EE-423.json), [EE-455](../../../decisions/EE-455.json), [EE-456](../../../decisions/EE-456.json) |
| Fold pass | rewritten 2026-12-19 to the 13 sections of [EE-406](../../../decisions/EE-406.json) from the earlier summary; Torian approved its recommendations on 2026-12-19 at 11:32Z, recorded as EE-455 and EE-456 |
| Serves | FD1 (stateful objects on one graph), FD2 (work as Effect programs) and FD3 (who decides), [the architecture drivers view](../../A0-architecture-drivers/README.md) |

## Stakeholders and concerns

- **Torian (founder and owner).** Daedalus must support physical engineering systems without reimplementing CAD, PLM, MES or simulation suites from scratch, and without hardcoding any vendor lock-in into Daedalus code.
- **Physical-system teams using Daedalus.** Teams need to plug their existing CAD, requirements, SysML, simulation, MES, plant data, digital-twin and PLM tools behind open-standard ports so Daedalus derives state truthfully from their systems of record.
- **Daedalus maintainers and adapter authors.** Maintainers need one clean driven-port contract per role, defined strictly from an open standard before any adapter is built, and a clear rule for when a recorded vendor gap justifies building a tool ourselves.

## Context

Every port in this view is a **driven port**: Daedalus drives it outward toward an external vendor product or physical system of record. The inward ports by which a person, an agent or another program drives Daedalus are **driving ports**, defined in [Daedalus's driving ports](../driving-ports/README.md). Both terms follow hexagonal architecture, and nothing here is called a door ([EE-423](../../../decisions/EE-423.json)).

```mermaid
flowchart LR
  subgraph daedalus["Daedalus"]
    graph["architecture graph"]
    ports["eight driven ports, one per role"]
  end
  registry["vendor registry (data, never code)"]
  subgraph outside["Outside zone"]
    vendors["vendor products (adapters)"]
    matter["machines, plants, prototypes"]
  end
  graph --> ports
  registry -- "picks the adapter" --> ports
  ports -- "open-standard protocol" --> vendors
  vendors --> matter
```

## Black box

### Purpose

Connect Daedalus's architecture graph to physical engineering tools and plant systems through eight open-standard driven ports, keeping all vendor products in registry data and deriving every Daedalus state from the outside system's record of what happened ([EE-373](../../../decisions/EE-373.json)).

### Function

Daedalus declares one driven port per physical realization role, each defined by an open standard:

| Role | Port, defined by | Example adapters (registry data, never code) |
|---|---|---|
| Design and CAD | [ISO 10303](ref:iso-10303) STEP, for product data | Siemens NX, PTC Creo, Dassault CATIA |
| Requirements exchange | [ReqIF](ref:reqif) (OMG) | IBM DOORS, Jama Connect, Polarion |
| System model | [SysML v2](ref:sysml-v2) API and Services (OMG) | any SysML v2 tool |
| Simulation | [FMI](ref:fmi), the Functional Mock-up Interface, for co-simulation (Modelica Association) | Ansys, Dymola, Simulink |
| Plan and realize (factory, MES) | ISA-95, published as [IEC 62264](ref:iec-62264) | Siemens Opcenter, Rockwell FactoryTalk |
| Machine and plant data | OPC UA ([IEC 62541](ref:iec-62541)) | any OPC UA server |
| Digital twin and asset | [Asset Administration Shell](ref:iec-63278-1) (IDTA) | any AAS server |
| Tracking and change control | PLM change orders: the engineering change order is the event, as a merge is for git | Siemens Teamcenter, PTC Windchill, Dassault 3DEXPERIENCE |

### Authority

| Action | Who may perform it | Guard |
|---|---|---|
| Design a driven port contract from its open standard | Spec writer drafts; person agrees | Standard catalog record checked against published source before implementation |
| Register or update a vendor adapter entry | Registry data change (person approves) | Vendor registry schema; code names no vendor (`DrivenPort.tla`) |
| Build a vendor adapter | Builder, only after a real user needs that adapter | Named user need guard (`DrivenPort.tla`) |
| Decide to build a tool ourselves | Person only, after code ranks vendor options | Recorded vendor gap plus person decision (`DrivenPort.tla`, `Recommendation.tla`) |

### Behavior

- **Ports before adapters.** Each driven port is designed from its open standard before any adapter exists (`DrivenPort.tla`).
- **Pull-driven adapters.** No adapter is built until a real user needs one (`DrivenPort.tla`, `adapterwithoutuser.cfg`).
- **Zero vendor names in code.** Every vendor is an adapter record in the vendor registry (Daedalus data); Daedalus code binds only to the open-standard port interface (`DrivenPort.tla`, `vendorincode.cfg`).
- **Make-vs-buy gap discipline.** Building a tool ourselves is a registry decision that starts from a recorded gap, where code ranks available options from fresh vendor facts (`VendorFact.tla`) and a person decides (`Recommendation.tla`, `DrivenPort.tla`, `buildwithoutgap.cfg`).
- **Event-derived state.** Each driven port reads the outside system's record of what happened (such as a PLM engineering change order or OPC UA telemetry event) and admits it to Daedalus's timeline as an observation, the way a merge in git is admitted ([EE-520](../../../decisions/EE-520.json)). Every state in Daedalus replays from that timeline.

### Structure

| Artifact | Location / Form | Role |
|---|---|---|
| Standard catalog records | `packages/naive/src/terms/standards/{iso-10303,reqif,sysml-v2,fmi,iec-62264,iec-62541,iec-63278-1}.json` | Track citation metadata and `checked` verification status for the seven published standards |
| Driven port contracts | Planned under `packages/daedalus/src/ports/physical/` | One open-standard black-box contract per role (not built) |
| Vendor registry data | Planned under [aspects and registry](../aspects-and-registry/README.md) | Maps roles and ports to vendor adapter entries and fresh vendor facts (not built) |
| Roadmap item | `docs/master/roadmap/items/physical-realization-ports.json` | Scopes catalog verification and black-box port contract design |

### Derivation

- **Physical system state in Daedalus** is derived on read from the outside system's immutable record (engineering change orders, STEP revisions, ReqIF baselines, AAS submodels), never hand-edited as a parallel truth.
- **Vendor freshness** for make-vs-buy ranking is derived from clock time and each fact kind's max age (`VendorFact.tla`).
- **Adapter selection** is derived from the vendor registry data for the requested role and port, never branched by vendor name in code.

### Effects

- Reads external engineering records and telemetry through the selected driven port's open-standard transport.
- Emits derived physical-system nodes, edges and plan deltas (BOM and work-order gaps) into Daedalus's architecture graph.
- Never mutates an external vendor system of record without an explicit authorized port call.

### Observation

- Every driven port exposes which open standard and version it speaks, which registry adapter id served a read, and the source record identifier from the external system.
- Standard catalog records expose `checked: null` until a person verifies each record against the published standard text.

## White box

### Purpose

Bind the eight physical realization driven ports to Effect `Context.Tag` service contracts and `Layer`-supplied adapters loaded from vendor registry data, while keeping every standard citation anchored in `packages/naive/src/terms/standards/`. Binding: `docs/master/roadmap/items/physical-realization-ports.json`, `packages/naive/src/terms/standards/iso-10303.json`, `tools/repos/effect/packages/effect/src/Context.ts`.

### Function

Each of the eight driven ports will be modeled as one Effect `Context.Tag` interface in `packages/daedalus/src/ports/physical/` (not built) with typed request/response `Schema` definitions derived from its open standard, so callers depend only on the Tag and never on a vendor module. Binding: `tools/repos/effect/packages/effect/src/Context.ts`, `tools/repos/effect/packages/effect/src/Schema.ts`.

### Authority

Make-vs-buy determinations bind to the decision kind's `decide` move in `packages/naive/src/engine/kinds/decision.ts` (only a person settles a recorded vendor gap), and vendor-fact freshness binds to `packages/naive/src/engine/freshness.ts`. Binding: `packages/naive/src/engine/kinds/decision.ts`, `packages/naive/src/engine/freshness.ts`.

### Behavior

Driven-port lifecycle rules, vendor-registry isolation and gap-gated self-builds are formally verified by `DrivenPort.tla`, `VendorFact.tla` and `Recommendation.tla`. Binding: `docs/master/daedalus/models/driven-port/DrivenPort.tla`, `docs/master/daedalus/models/vendor-fact/VendorFact.tla`, `docs/master/daedalus/models/recommendation/Recommendation.tla`.

### Structure

Today the repository holds seven standard catalog JSON records in `packages/naive/src/terms/standards/` (`iso-10303.json`, `reqif.json`, `sysml-v2.json`, `fmi.json`, `iec-62264.json`, `iec-62541.json`, `iec-63278-1.json`) and the roadmap item `docs/master/roadmap/items/physical-realization-ports.json`; the port modules and adapter `Layer` implementations are not built. Binding: `packages/naive/src/terms/standards/iso-10303.json`, `packages/naive/src/terms/standards/sysml-v2.json`, `docs/master/roadmap/items/physical-realization-ports.json`, `tools/repos/effect/packages/effect/src/Layer.ts`.

### Derivation

External record snapshots (STEP assemblies, ReqIF specs, PLM engineering change orders) will be decoded via Effect `Schema` into pure domain values and projected into Daedalus's architecture graph without mutating external state; freshness is computed purely in `freshness.ts`. Binding: `packages/naive/src/engine/freshness.ts`, `tools/repos/effect/packages/effect/src/Schema.ts`.

### Effects

Outward adapter calls (SysML v2 REST API, OPC UA sessions, AAS HTTP API, FMI co-simulation runs) will execute as typed `Effect` programs injected via `Layer` so tests can swap in deterministic in-memory adapters with zero network or vendor dependencies. Binding: `tools/repos/effect/packages/effect/src/Effect.ts`, `tools/repos/effect/packages/effect/src/Layer.ts`.

### Observation

Standard citation linkage is checked continuously by `packages/daedalus/src/citations.ts`, and runtime port telemetry (adapter id, standard version, external record id) will emit through Effect structured logging and spans when port adapters are built. Binding: `packages/daedalus/src/citations.ts`, `tools/repos/effect/packages/effect/src/Effect.ts`.

## Relationships

| Neighbor view | Direction | Contract |
|---|---|---|
| [Daedalus's driving ports](../driving-ports/README.md) | counterpart | Defines the inward driving ports (CLI, MCP, HTTP), distinct from the outward driven ports specified here ([EE-423](../../../decisions/EE-423.json)) |
| [The architecture standard](../architecture-standard/README.md) | realizes physical binding | Supplies the general metamodel and physical-binding structure that these eight ports populate |
| [Aspects and registry](../aspects-and-registry/README.md) | reads vendor data from | Holds the vendor registry data, fresh vendor facts (`VendorFact.tla`) and option ranking (`Recommendation.tla`) |
| [Groundwork and who runs it](../groundwork-and-who-runs-it/README.md) | supplies BOM/work-order inputs for | Project planning (6.3.1) in the physical binding derives `desired - actual` from BOMs and work orders read through these ports |
| [Standards coverage](../standards-coverage/README.md) | tracks verification of | Tracks `checked` status for the seven physical engineering standards plus PLM change-order conventions |
| [whole-system verification](../whole-system-verification/record.md) | checked by | WSV-3 (static cross-view contract check) and WSV-5 (walking skeleton integration test) |

## Runtime view

### Reading a physical change order and deriving state

1. A physical-system team configures an adapter record in the vendor registry for the Tracking and change control driven port (PLM change orders).
2. Daedalus resolves the adapter `Layer` from registry data without naming any vendor in code.
3. The driven port reads the latest engineering change order event from the outside PLM system.
4. Daedalus decodes the event through its open-standard port schema and derives the updated physical node and BOM/work-order plan state in the architecture graph.

### Failure scenarios (from TLC bug configs)

- **Speculative adapter without a user ([`adapterwithoutuser.cfg`](../models/driven-port/adapterwithoutuser.cfg), breaks).** Without the real-user guard, an adapter is built for a vendor nobody uses, violating `AdapterNeedsPortAndUser`.
- **Vendor hardcoded in Daedalus code ([`vendorincode.cfg`](../models/driven-port/vendorincode.cfg), breaks).** Without the registry-isolation guard, a vendor product is named directly in code instead of registry data, violating `CodeNamesNoVendor`.
- **Self-built tool without a recorded gap and person decision ([`buildwithoutgap.cfg`](../models/driven-port/buildwithoutgap.cfg), breaks).** Without the gap-and-person guard, Daedalus builds a replacement tool when vendors exist or without a person's sign-off, violating `SelfBuildRequiresGapAndPerson`.

## Models

This view is verified by one new TLC-checked [TLA+](ref:tla-plus) model plus two existing Daedalus registry models:

| Model | Path | Verification result | Bug configs that break |
|---|---|---|---|
| DrivenPort | [models/driven-port/DrivenPort.tla](../models/driven-port/DrivenPort.tla) | [`design.cfg`](../models/driven-port/design.cfg) holds (`TypeOK`, `AdapterNeedsPortAndUser`, `CodeNamesNoVendor`, `SelfBuildRequiresGapAndPerson`) | [`adapterwithoutuser.cfg`](../models/driven-port/adapterwithoutuser.cfg) breaks, [`vendorincode.cfg`](../models/driven-port/vendorincode.cfg) breaks, [`buildwithoutgap.cfg`](../models/driven-port/buildwithoutgap.cfg) breaks |
| VendorFact | [models/vendor-fact/VendorFact.tla](../models/vendor-fact/VendorFact.tla) | `design.cfg` holds | enforces freshness derivation on vendor registry facts |
| Recommendation | [models/recommendation/Recommendation.tla](../models/recommendation/Recommendation.tla) | `design.cfg` holds | enforces code ranking with person-only make-vs-buy determination |

## Quality

Quality attributes follow [ISO/IEC 25010](ref:iso-iec-25010):

- **Compatibility (interoperability).** Anchoring every driven port to a published open standard ([ISO 10303](ref:iso-10303), [ReqIF](ref:reqif), [SysML v2](ref:sysml-v2), [FMI](ref:fmi), [IEC 62264](ref:iec-62264), [IEC 62541](ref:iec-62541), [Asset Administration Shell](ref:iec-63278-1)) avoids proprietary lock-in.
- **Maintainability (modularity and replaceability).** Keeping all vendor names in registry data lets teams swap vendor products behind a port with zero changes to Daedalus core code.
- **Reliability (truthfulness).** Deriving Daedalus state from external system records prevents drift between Daedalus's graph and physical reality on the factory floor.
- **Functional suitability (appropriateness).** Requiring a real user before building any adapter and a recorded gap before building any tool ourselves prevents speculative engineering.

## Standards

| Standard | How this view uses it |
|---|---|
| [ISO 10303](ref:iso-10303) | STEP product data exchange for the Design and CAD driven port (`checked: null`) |
| [ReqIF](ref:reqif) | Requirements interchange format for the Requirements exchange driven port (`checked: null`) |
| [SysML v2](ref:sysml-v2) | OMG SysML v2 API and Services for the System model driven port (`checked: null`) |
| [FMI](ref:fmi) | Functional Mock-up Interface for the Simulation driven port (`checked: null`) |
| [IEC 62264](ref:iec-62264) | ISA-95 enterprise-control integration for the Plan and realize (MES) driven port (`checked: null`) |
| [IEC 62541](ref:iec-62541) | OPC UA for the Machine and plant data driven port (`checked: null`) |
| [Asset Administration Shell](ref:iec-63278-1) | IDTA standard for the Digital twin and asset driven port (`checked: null`) |
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Defines this page as a 13-section architecture view under [EE-406](../../../decisions/EE-406.json) |
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Supplies system life cycle stage classification |
| [ISO/IEC 25010](ref:iso-iec-25010) | Supplies the quality characteristics in the Quality section |
| [TLA+](ref:tla-plus) | Formal verification of `DrivenPort.tla`, `VendorFact.tla` and `Recommendation.tla` under TLC |

## Decisions

| Decision | What it settles for this view | Enforcer |
|---|---|---|
| [EE-373](../../../decisions/EE-373.json) | Daedalus designs, simulates, plans and tracks physical systems through one open-standard port per role; vendors are registry adapters; we build a tool ourselves only on a recorded gap | `DrivenPort.tla`, `physical-realization-ports.json` |
| [EE-423](../../../decisions/EE-423.json) | Outward ports toward vendor products are driven ports; inward ports are driving ports; nothing here is called a door | `docs/master/daedalus/physical-realization-ports/README.md` |
| [EE-455](../../../decisions/EE-455.json) | Initial physical driven-port contracts are scoped to read-only event ingestion; write-back operations wait for a dedicated authorization and safety decision | `needs-judgment` until the driven-port contract schemas are built |
| [EE-456](../../../decisions/EE-456.json) | PLM change orders adopt OSLC Change Management (`oslc-core`) paired with EIA-649 (`eia-649`), and all eight standard catalog records are verified before port design | `needs-judgment` until the catalog verification checks and port contracts are built |

Torian approved these two decisions on 2026-12-19 at 11:32Z, on the recommendations in pull request #991.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Standard versions are pinned per catalog record and per driven-port contract; adapters evolve in registry data without breaking core code ([Black box: Structure](#structure)) |
| 2 | answered | Daedalus stores only derived graph state and registry metadata; authoritative CAD, PLM, MES and plant records stay in the external systems ([Black box: Derivation](#derivation)) |
| 3 | answered | Port design starts from checked open-standard records; adapter work starts only when a real user needs one (`DrivenPort.tla`). See [Behavior](#behavior) |
| 4 | answered | A port contract whose standard nobody has checked against the published text is not verified. The record shows it as `checked: null` until a person checks it ([Observation](#observation)); which records still wait is in [Open work](#open-work) |
| 5 | answered | If no vendor fills a role, work pauses on a recorded gap until code ranks options and a person decides whether to build a tool ourselves (`DrivenPort.tla`, `Recommendation.tla`). See [Authority](#authority) |
| 6 | answered | Re-reading the same external engineering change order or STEP revision produces the same derived state in Daedalus ([Black box: Derivation](#derivation)) |
| 7 | answered | Hardcoding a vendor in code, building an adapter without a user, or self-building without a recorded gap are caught by `DrivenPort.tla` bug configs and registry checks. See [Failure scenarios](#failure-scenarios-from-tlc-bug-configs) |
| 8 | answered | Scope is bounded to the eight named roles and pull-driven adapters; no speculative adapters are built (`DrivenPort.tla`). See [Function](#function) |
| 9 | open | Writing back to an external PLM, MES or plant controller is physically and operationally irreversible; write-back safeguards and authorization boundaries are not built |
| 10 | answered | Multiple physical systems or plants can bind different vendor adapters to the same driven port concurrently via independent Effect `Layer` instances ([White box: Effects](#effects)) |
| 11 | answered | A failed or cancelled external read leaves Daedalus's last derived graph snapshot intact and never mutates the external system ([Black box: Effects](#effects)) |
| 12 | answered | Authority per action is fixed in [Black box: Authority](#authority): spec writers draft ports, code ranks options, and only a person approves registry changes and make-vs-buy builds |

## Open work

1. **Verify the seven standard catalog records against published texts.** All seven records (`iso-10303`, `reqif`, `sysml-v2`, `fmi`, `iec-62264`, `iec-62541`, `iec-63278-1`) currently have `checked: null`, and PLM change orders still need a catalog record (such as an [OSLC](ref:oslc-core) Change Management or [EIA-649](ref:eia-649) reference). Not built (roadmap item `physical-realization-ports`).
2. **Design the eight driven-port black-box contracts.** Define one Effect `Context.Tag` and `Schema` contract per role from the verified standards before any adapter exists. Not built (roadmap item `physical-realization-ports`).
3. **Define the vendor registry schema and adapter loader.** Connect driven ports to [aspects and registry](../aspects-and-registry/README.md) so adapter selection is purely registry data. Not built.
4. **First real-user adapter.** Wait until a named physical-system user requests a specific role and vendor before building any concrete adapter.

### Folded out of this view

Nothing was deleted from the prior summary: the eight-role table, hexagonal driven-vs-driving boundary, four rules and unbuilt state are preserved and expanded into the 13 sections of [EE-406](../../../decisions/EE-406.json).
