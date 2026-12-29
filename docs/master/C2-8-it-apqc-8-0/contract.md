# IT: owners, boundary, requests and needs

Up: [the IT view](README.md)

Re-derived on 2026-12-15 under the metamodel. The three points the draft left as choices are settled by rules already decided, and Torian's decision of 2026-12-21 on policies and controls is applied. The view lists them under Decisions.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository. The names of the record files are not decided (EE-641); transactional types are one file per instance in a folder named after the type, under the owner's name.
In a business folder each record is a file; on the hosted service it is a row in the business's own database (EE-546, EE-559).
A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Where it lives (B7) |
|---|---|---|---|---|
| connection | 8.5.1.5, 8.5.2.5, 8.5.3.3, 8.6.4.3 | 8.0 | 8.0 | it.json, section |
| permission | 8.3.8.1, 8.3.8.3 | 8.3.8 | 8.3 (lifted) | it-resilience-and-risk.json, section |
| service | 8.1.1.1, 8.1.2.4, 8.1.3.2, 8.1.5.3 | 8.1 | 8.1 | it-customer-relationships.json, section |
| configuration-item | 8.7.7.1, 8.7.7.2, 8.7.7.3, 8.7.7.4, 8.7.7.5 | 8.7.7 | 8.7 (lifted) | support-services.json, section |
| incident | 8.3.8.6, 8.7.5.9, 8.7.6.5, 8.7.6.8, 8.7.8.1, 8.7.8.6 | 8.0 | 8.0 | it/incidents/<id>.json |
| service-request | 8.7.8.1, 8.7.8.3, 8.7.8.5 | 8.7.8 | 8.7 (lifted) | it/support-services/service-requests/<id>.json |
| change-request | 8.6.2.1, 8.6.2.2, 8.6.2.3, 8.6.2.7, 8.6.3.1, 8.6.3.2, 8.6.3.3, 8.6.3.4, 8.6.3.6, 8.6.3.7 | 8.6 | 8.6 | it/deployments/change-requests/<id>.json |
| software-release | 8.6.4.5, 8.6.4.6, 8.6.4.8, 8.6.4.9, 8.6.5.4, 8.6.5.7 | 8.6 | 8.6 | it/deployments/software-releases/<id>.json |
| architecture-principle | 8.2.1.5, 8.2.3.1 | 8.2 | 8.2 | it-business-strategy.json, section |
| venture-data-model | 8.4.2.2 | 8.4.2.2 | 8.4 (lifted) | information.json, section |
| instruction-file | 8.5.1.2, 8.5.3.7 | 8.5 | 8.5 | services-and-solutions.json, section |
| service-level, naming the IT service in `service` (EE-614) | 8.1.3.3, 8.1.5.4, 8.1.5.6, 8.1.5.7 here; 5.1 in Service delivery | 0 | the business (0), because IT and Service delivery both write it | business/service-levels/<id>.json |
| knowledge-sources, one line per record type: the system that holds it and who keeps it right (EE-614; not built) | 8.4.2.3, 8.4.2.4, 8.4.2.5 | 8.4.2 | venture (0), whose map it is | knowledge/sources.json |
| project (Capabilities' type) | 8.2.2.4, 8.2.2.6 here; 13.2.3 in Capabilities | 0 | venture (0) | a record of its own under the venture ([EE-675](../../decisions/EE-675.json); the placement rule across functions; the checker script of 2026-12-15 checked only this function's types) |

Today's routes move with their owners: `it/changes` and `it/releases` go under `it/deployments/`, and `it/service-requests` under `it/support-services/` (a code change, not built). `it/connections/<id>.json` stays as it is, because each connection is a record of its own (EE-675).

### The nine record types of EE-690

[EE-690](../../decisions/EE-690.json) gives IT nine more record types. The owner follows the same rule (T8). The seven with a lifecycle are node kinds, each generated from its record schema, with a contract in [`kinds/`](kinds/). The writers are the activities that are to write the type, as [its specification](../../../packages/naive/src/functions/it/record-types-asked-for/index.ts) names them.

| Record type | Writers | Owner | Lifecycle model | Where it lives | Contract |
|---|---|---|---|---|---|
| `crisis-arrangement` | 8.3.4.3, 8.3.7.2 | 8.3 | Document | it/crisis-arrangements/<id>.json | [crisis-arrangement.json](kinds/crisis-arrangement.json) |
| `data-source-check` | 8.4.2.3 | 8.4 (lifted) | none: a fact that does not change | it/data-source-checks/<id>.json | none, it is no kind |
| `it-calendar-entry` | 8.5.3.3, 8.6.1.2, 8.6.3.5, 8.7.3.1, 8.7.6.6, 8.7.6.8 | 8.0 | Register | it/calendar/<id>.json | [it-calendar-entry.json](kinds/it-calendar-entry.json) |
| `it-customer-need` | 8.1.1.1, 8.1.2.1, 8.1.4.2, 8.1.4.3, 8.1.5.1, 8.7.5.5 | 8.0 | Case | it/needs/<id>.json | [it-customer-need.json](kinds/it-customer-need.json) |
| `job-run` | 8.7.6.2 | 8.7 (lifted) | none: a fact that does not change | it/job-runs/<id>.json | none, it is no kind |
| `penetration-test` | 8.3.8.7 | 8.3 (lifted) | Program | it/penetration-tests/<id>.json | [penetration-test.json](kinds/penetration-test.json) |
| `security-alert` | 8.3.5.7, 8.7.6.7 | 8.0 | Case | it/security-alerts/<id>.json | [security-alert.json](kinds/security-alert.json) |
| `system-test` | 8.1.4.8, 8.6.2.4, 8.6.2.7, 8.6.3.4, 8.6.4.1, 8.6.4.2, 8.6.4.4, 8.6.4.6, 8.7.8.6 | 8.0 | Document | it/system-tests/<id>.json | [system-test.json](kinds/system-test.json) |
| `user-account` | 8.3.8.2, 8.3.8.4, 8.3.8.5, 8.7.8.5 | 8.0 | Register | it/user-accounts/<id>.json | [user-account.json](kinds/user-account.json) |

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | goal | Strategy (1.0), owner 1.2 | 2 | 8.1.2, 8.1.3, 8.1.4, 8.1.6, 8.2.1, 8.2.2, 8.2.4, 8.2.5, 8.2.6, 8.2.7, 8.4.1, 8.4.2, 8.7.1, 8.7.4 |
| Input | strategic-initiative | Strategy (1.0), owner 1.3 (writers in re-derived C2.1) | 7 | 8.2.1, 8.2.2 |
| Input | constraints | Strategy (1.0), owner 1.1 | 3 | 8.2.1, 8.2.3, 8.3.1, 8.5.1, 8.5.3 |
| Input | industry-anatomy | Strategy (1.0), owner 1.1 | 4 | 8.2.1, 8.2.7, 8.3.1 |
| Input | bet | Strategy (1.0), owner 1.2 | 1 | 8.2.7 |
| Input | product | Products (2.0) | 11 | 8.1.2, 8.4.2, 8.5.1, 8.5.2, 8.5.3, 8.5.4, 8.5.5, 8.6.2, 8.6.3, 8.6.4, 8.7.1, 8.7.2, 8.7.4 |
| Input | product-capability | Products (2.0) | 17 | 8.1.2, 8.5.1, 8.5.2 |
| Input | requirement | Products (2.0): 2.2.3 writes it (decided); 0 producers today | 2 | 8.1.2, 8.1.4, 8.4.1, 8.4.2, 8.5.1, 8.5.3, 8.5.4 |
| Input | bug | 2.3 | 2 | 8.1.7, 8.5.4, 8.5.5, 8.6.3, 8.7.5 |
| Input | budget | Finance (9.0) | 3 | 8.1.4, 8.2.2, 8.2.5, 8.2.6, 8.5.3, 8.7.1, 8.7.4 |
| Input | spend-register | Finance (9.0) | 3 | 8.1.2, 8.1.4, 8.1.5, 8.1.7, 8.2.2, 8.2.5, 8.3.2, 8.5.1, 8.5.2, 8.7.1, 8.7.2, 8.7.4, 8.7.7 |
| Input | people | Human capital (7.0) | 8 | 8.1.1, 8.3.8, 8.7.8 |
| Input | team-plan | Human capital (7.0) | 8 | 8.1.1, 8.1.3, 8.1.5, 8.3.8, 8.6.1, 8.6.2, 8.6.5, 8.7.2, 8.7.5 |
| Input | obligation | Risk and compliance (11.0) | 2 | 8.1.5, 8.3.1, 8.3.3, 8.3.5, 8.3.6, 8.4.3, 8.6.3, 8.7.7 |
| Input | risk | Risk and compliance (11.0) | 8 | 8.3.1, 8.3.2, 8.3.3, 8.3.4 |
| Input | policy | venture (0): every function writes its own, IT included | 26 | 8.3.3, 8.3.5, 8.4.3 |
| Input | control | venture (0): every function writes its own, IT included | 8 | 8.2.5, 8.3.3, 8.3.5, 8.3.6 |
| Input | continuity-plan | Risk and compliance (11.0) | 3 | 8.3.4, 8.3.7, 8.7.6 |
| Input | control-test | 0 | 4 | 8.3.6 |
| Input | audit | Risk and compliance (11.0) | 1 | 8.3.6 |
| Input | access-grant | Assets (10.0) | 3 | 8.3.5 |
| Input | fixed-asset | Assets (10.0) | 11 | 8.6.4, 8.7.4, 8.7.6, 8.7.7 |
| Input | supplier | Supply chain (4.0) | 4 | 8.1.5, 8.3.7, 8.7.1, 8.7.5 |
| Input | process | Capabilities (13.0) | 10 | 8.2.4, 8.6.1, 8.7.3 |
| Input | postmortem | 13.3 | 5 | 8.7.5, 8.7.6 |
| Input | project | 0 | 7 | 8.1.4, 8.2.2, 8.2.5, 8.2.6, 8.2.7 |
| Input | support-policy | Customer service (6.0) | 6 | 8.2.4, 8.6.5, 8.7.2, 8.7.5, 8.7.8 |
| Input | support-case | Customer service (6.0) | 20 | 8.1.7, 8.5.5, 8.6.5, 8.7.2, 8.7.5 |
| Control | delegation, decision rights, approval classes (spend, security-loosening, new-dependency, cancel-or-downgrade, irreversible-data-change), publication policy, venture phase | venture (0) | 0 for delegation and decision rights | see the process contracts |
| Output | connection, permission, service, configuration-item, incident, service-request, change-request, software-release, architecture-principle, venture-data-model, instruction-file; written here, owned elsewhere: service-level, knowledge-sources | IT | | read by every function that reaches an outside system or holds a record type kept elsewhere |
| Output (key documents, Compiled) | IT service catalog, IT performance report, transformation roadmap, deployment schedule | IT | | B9 |
| Mechanism | IT agent, code, a person with the decision right (person-only acts: approve, connect, revoke, move a system of record, widen a permission); the Naive platform (accounts, authentication, Nango behind the connection port, the token vault, connection probes) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.
Naive starts the work that makes it and asks a person only for what no work can make (EE-542, EE-544; not built).

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | team-plan | 8.1.1 | Human capital (7.0) | 0 producers today |
| RQ2 | requirement | 8.1.2 | Products (2.0), writer 2.2.3 (decided) | 0 producers today |
| RQ3 | product-capability | 8.1.2 | Products (2.0) | 0 producers today |
| RQ4 | team-plan | 8.1.3 | Human capital (7.0) | joins RQ1 (B8: one request per missing record) |
| RQ5 | requirement | 8.1.4 | Products (2.0), writer 2.2.3 (decided) | joins RQ2 (B8: one request per missing record) |
| RQ6 | team-plan | 8.1.5 | Human capital (7.0) | joins RQ1 (B8: one request per missing record) |
| RQ7 | control | 8.2.5 | none: IT writes its own controls (decided 2026-12-21) | retired as a request |
| RQ8 | control | 8.3.3 | none: IT writes its own controls (decided 2026-12-21) | retired as a request |
| RQ9 | continuity-plan | 8.3.4 | Risk and compliance (11.0) | 0 producers today |
| RQ10 | control | 8.3.5 | none: IT writes its own controls (decided 2026-12-21) | retired as a request |
| RQ11 | access-grant | 8.3.5 | Assets (10.0) | 0 producers today |
| RQ12 | control | 8.3.6 | none: IT writes its own controls (decided 2026-12-21) | retired as a request |
| RQ13 | control-test | 8.3.6 | Risk and compliance (11.0) | 0 producers today |
| RQ14 | audit | 8.3.6 | Risk and compliance (11.0) | 0 producers today |
| RQ15 | continuity-plan | 8.3.7 | Risk and compliance (11.0) | joins RQ9 (B8: one request per missing record) |
| RQ16 | team-plan | 8.3.8 | Human capital (7.0) | joins RQ1 (B8: one request per missing record) |
| RQ17 | requirement | 8.4.1 | Products (2.0), writer 2.2.3 (decided) | joins RQ2 (B8: one request per missing record) |
| RQ18 | requirement | 8.4.2 | Products (2.0), writer 2.2.3 (decided) | joins RQ2 (B8: one request per missing record) |
| RQ19 | product-capability | 8.5.1 | Products (2.0) | joins RQ3 (B8: one request per missing record) |
| RQ20 | requirement | 8.5.1 | Products (2.0), writer 2.2.3 (decided) | joins RQ2 (B8: one request per missing record) |
| RQ21 | product-capability | 8.5.2 | Products (2.0) | joins RQ3 (B8: one request per missing record) |
| RQ22 | requirement | 8.5.3 | Products (2.0), writer 2.2.3 (decided) | joins RQ2 (B8: one request per missing record) |
| RQ23 | requirement | 8.5.4 | Products (2.0), writer 2.2.3 (decided) | joins RQ2 (B8: one request per missing record) |
| RQ24 | team-plan | 8.6.1 | Human capital (7.0) | joins RQ1 (B8: one request per missing record) |
| RQ25 | team-plan | 8.6.2 | Human capital (7.0) | joins RQ1 (B8: one request per missing record) |
| RQ26 | team-plan | 8.6.5 | Human capital (7.0) | joins RQ1 (B8: one request per missing record) |
| RQ27 | team-plan | 8.7.2 | Human capital (7.0) | joins RQ1 (B8: one request per missing record) |
| RQ28 | team-plan | 8.7.5 | Human capital (7.0) | joins RQ1 (B8: one request per missing record) |
| RQ29 | continuity-plan | 8.7.6 | Risk and compliance (11.0) | joins RQ9 (B8: one request per missing record) |
| RQ30 | delegation | 8.3.8 | venture (0) | control; person-only, a decision card; the ceiling no permission may pass |
| RQ31 | decision rights | 8.6.1 | venture (0) | control; person-only: who approves changes (8.6.1.5) |

Outbound: what a process asks of another owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 8.1.3 | communicate IT services | Human capital (7.0), employee communications |
| RO2 | 8.1.5 | contract | External relationships (12.0), keeper of contract, the one record type for everyone outside the business (EE-615) |
| RO3 | 8.1.6 | requirement | Products (2.0), owner of requirement (2.2.3) |
| RO4 | 8.2.2 | resources | Finance (9.0) for budget; Human capital (7.0) for team-plan |
| RO5 | 8.2.3 | policy exception | the function that wrote the policy; for one of IT's own policies, IT's own writing activity, with no request |
| RO6 | 8.2.5 | retired as a request: IT writes its own policies and controls (decided 2026-12-21), so this activity writes the record itself | none; the placement rule puts policy and control at the venture |
| RO7 | 8.3.1 | risk entry | Risk and compliance (11.0), owner of risk |
| RO8 | 8.3.1 | retired as a request: IT writes its own policies and controls (decided 2026-12-21), so this activity writes the record itself | none; the placement rule puts policy and control at the venture |
| RO9 | 8.3.2 | risk entry | Risk and compliance (11.0); joins RO7 |
| RO10 | 8.3.3 | retired as a request: IT writes its own policies and controls (decided 2026-12-21), so this activity writes the record itself | none; the placement rule puts policy and control at the venture |
| RO11 | 8.3.3 | retired as a request: IT writes its own policies and controls (decided 2026-12-21), so this activity writes the record itself | none; the placement rule puts policy and control at the venture |
| RO12 | 8.3.3 | training | Human capital (7.0), owner of learning |
| RO13 | 8.3.4 | continuity plan | Risk and compliance (11.0), owner of continuity-plan |
| RO14 | 8.3.5 | retired as a request: IT writes its own policies and controls (decided 2026-12-21), so this activity writes the record itself | none; the placement rule puts policy and control at the venture |
| RO15 | 8.3.6 | control test | Risk and compliance (11.0), owner of control-test |
| RO16 | 8.3.6 | corrective action | Risk and compliance (11.0), owner of corrective-action |
| RO17 | 8.3.7 | continuity plan | Risk and compliance (11.0); joins RO13 |
| RO18 | 8.3.7 | training | Human capital (7.0); joins RO12 |
| RO19 | 8.4.3 | retired as a request: IT writes its own policies and controls (decided 2026-12-21), so this activity writes the record itself | none; the placement rule puts policy and control at the venture |
| RO20 | 8.5.1 | policy exception | the function that wrote the policy; for one of IT's own policies, IT's own writing activity, with no request |
| RO21 | 8.5.3 | policy exception | the function that wrote the policy; for one of IT's own policies, IT's own writing activity, with no request |
| RO22 | 8.5.4 | change | 8.6 (owner of change-request, inside IT) |
| RO23 | 8.5.5 | change | 8.6; joins RO22 for the same change |
| RO24 | 8.6.1 | retired as a request: IT writes its own policies and controls (decided 2026-12-21), so this activity writes the record itself | none; the placement rule puts policy and control at the venture |
| RO25 | 8.6.2 | training | Human capital (7.0); joins RO12 |
| RO26 | 8.6.5 | communications | Customer service (6.0) for customer-facing notes and help articles; Human capital (7.0) for the team |
| RO27 | 8.6.5 | training | Human capital (7.0); joins RO12 |
| RO28 | 8.7.1 | supplier | Supply chain (4.0), owner of supplier |
| RO29 | 8.7.2 | supplier | Supply chain (4.0); joins RO28 |
| RO30 | 8.7.4 | change | 8.6 (inside IT) |
| RO31 | 8.7.4 | budget | Finance (9.0), owner of budget (licence volumes) |
| RO32 | 8.7.5 | knowledge article | Capabilities (13.0), owner of knowledge-article (internal answers) |

Answered here for other functions: Strategy's 1.1.3.4 reads connection (producers exist: 8.5.1, 8.5.3, 8.6.4); Strategy's RO4 (realign), RO8 (inform) and RO9 (start initiative) reach 8.0 when an initiative or goal names IT; Human capital's 7.7.2 and 7.7.4 and Capabilities' 13.6.3 and 13.8.4 to 13.8.9 are answered by service-request, connection, the lines of knowledge-sources and venture-data-model (see CROSS_FUNCTION.md).

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | it-service-level | 8.1.5 output; read by 8.1.7, 8.3.2, 8.3.4, 8.7.3 | 8.1 (writers 8.1.3.3, 8.1.5.4, 8.1.5.6, 8.1.5.7) | the IT part of service-level after the E2 split by service: a record of its own; schema not built | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); replaced 2026-12-26 by EE-614: a service-level record that names the IT service (drafted, person confirms) |
| N2 | system-of-record | 8.4.2 output; read by 8.4.1, 8.4.3, 8.4.4; the A3 lifecycle node kind | 8.4 (writers 8.4.2.3 to 8.4.2.5, all person acts) | new record type and node kind (A3 4.2, TLC-checked model); one entry per record type, in a record of its own under 8.4; check-sources stays the reader | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); replaced 2026-12-26 by EE-614: a line of knowledge-sources, moved only by a person (drafted, person confirms) |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| activity-assignments, element-owners, evidence, lead-plan, pillar | 8.1.1, 8.1.6, 8.2.4, 8.2.7, 8.3.1, 8.3.6, 8.4.2, 8.7.3 | deleted 15:12Z (unchanged) |
| delegation, decision-rights, publication-policy | 8.1.1, 8.2.3, 8.3.1, 8.3.3, 8.3.5, 8.3.8, 8.4.1, 8.4.3, 8.4.4, 8.6.1, 8.6.3 | venture controls, not inputs: kept as controls (RQ for the person-only ones) |
| venture-goal | 8.1.2, 8.2.1, 8.2.2, 8.2.5, 8.4.1, 8.7.1 | goals (1.2) carry it; 0 producers |
| market-anatomy | 8.2.1, 8.3.1 | deleted in C2.1; industry-anatomy covers it |
| provenance | 8.1.7, 8.2.5, 8.3.3, 8.3.6, 8.3.7, 8.3.8 | the timeline, not a record type |
| detector | 8.2.5, 8.3.3 | Naive platform machinery, not a business record |
| knowledge-sources, naive-config, where-used | 8.2.1, 8.2.3, 8.3.4, 8.3.5, 8.4.1 to 8.4.4, 8.5.1 | Naive platform data, except knowledge-sources, whose lines 8.4 reads and moves since EE-614 |
| freshness-log, data-stream | 8.4.4 | information-health computes freshness from connections and settings |
| release | 8.3.7 | replaced by software-release (R7) |
| worker | 8.3.8 | a mechanism (a role's worker definition), not an input; permission names the role |
| validation-team | 8.6.5, 8.7.5 | team-plan covers it; 0 producers |
| meeting | 8.1.6 | IT needs no meeting record to work with its customers; the relationship mechanism is a decision |
| customer | 8.3.5, 8.6.2, 8.6.5, 8.7.8 | IT reads no customer records; customer-facing notes are Customer service's (RO26) |
| service-offer | 8.1.5 | Service delivery's offer is not needed to set IT service levels |
| competitor | 8.5.2 | lifecycle planning reads intelligence from 8.2.1, not competitors |
| spend-register (kept) | 8.1.2, 8.1.4, 8.1.5, 8.1.7, 8.2.2, 8.2.5, 8.3.2, 8.5.1, 8.5.2, 8.7.1, 8.7.2, 8.7.4, 8.7.7 | kept, not deleted: IT spend per connection and supplier is computed from it (it-spend); money-summary is not read |
| handoff, decision-record | all 44 workflows | handoffs become B8 requests (RO1 to RO32); decision records are the Decision outputs |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (it) | level 1 trigger: the IT intake meeting opens first runs of 8.1.1, 8.4.2 (the greenfield or brownfield question) and 8.5.1 | mapped (drafted, person confirms) |
| quarterly-access-review | a scheduled run of activity 8.3.8.5 | mapped (drafted, person confirms) |
| tool-selection skill, naive tools recommend | activities 8.5.1.3 and 8.5.1.5 (choose a tool, then declare its connection) | mapped (drafted, person confirms) |
| the 44 process workflows (8-1-1 to 8-7-8) | one run per process; each catch-all write of connection is narrowed to the types in section 4 | mapped (drafted, person confirms) |

## 10. The To re-derive items, and the placements the brief decided

Items 1 to 4 are the light fold's list; items 5 to 10 apply the brief's decided placements and its notes on connections and the system-of-record setting.

| Item | Resolution |
|---|---|
| 1. ICOM not authored | Authored here for all 44 processes ([the processes page](processes.md#3-level-3-the-processes)); levels 1 and 2 are computed from it. |
| 2. Every boundary row was a handoff | Each is now a B8 request naming the record type and its owner: inbound RQ1 to RQ31, outbound RO1 to RO32 (section 6). No IT process writes another function's record except project, which the brief decided. |
| 3. venture-data-model and instruction-file | Both kept. The schemas already say what they hold: venture-data-model is the business's own product and operations model, not Naive's record types; instruction-file is a file in the business's repositories that agents read, kept as path, steward and staleness. Neither defines a type, so D2's rule is not broken. venture-data-model moves to 8.4 (8.4.2.2), instruction-file to 8.5 (8.5.1.2, 8.5.3.7). |
| 4. permission versus access-grant | Both kept (R7: logical and physical access are two concepts). permission is written only by 8.3.8.1 and 8.3.8.3, so T8 gives 8.3. A function that grants access (9.8 internal controls, 7.0 onboarding, 10.0 for physical access) raises a request to 8.3.8 (R4), so the owner does not move. |
| 5. change-request and software-release | As decided: 8.6.3 writes change-request and 8.6.4 and 8.6.5 write software-release. 8.6.2 also writes the plan fields of change-request (window, rollout groups, rollback); the owner stays 8.6. Transactional, one file per instance under it/deployments/. |
| 6. project | As decided, 8.2.2.4 and 8.2.2.6 declare their project write. With 13.2.3 also writing it, the placement rule puts project at the venture. |
| 7. Connections | Nango sits behind the connection port; the box keeps connection records only (provider, scopes, status, Nango's id as a pointer). 8.5.1.5 declares, 8.5.3.3 writes the integration contract, 8.6.4.3 connects (signed by the person, never Nango), 8.5.2.5 revokes (person, box-first). fail and recover are Naive platform observations on the node, not writes. One connection per business per system; permission narrows each role. Writers span 8.5 and 8.6, so T8 gives 8.0 (P1). |
| 8. System-of-record setting per record type | A line of knowledge-sources (EE-614, replacing N2), one per record type, moved only by person acts in 8.4.2.3 to 8.4.2.5. Naive ships the default per type (computed by the Naive platform); a business overrides it by decision; check-sources refuses two systems of record (P2). |
| 9. policy written by IT processes | Reversed by Torian's decision of 2026-12-21: every function writes its own policies and controls. 8.2.3, 8.3.3, 8.3.5, 8.4.3, 8.5.1, 8.5.3 and 8.6.1 write IT's policies, and 8.2.5 and 8.3.3 write IT's controls. With writers in every function, the placement rule puts policy and control at the venture. |
| 10. Service levels (E2) | 8.1 writes a service-level record that names the IT service (EE-614, replacing N1). The service record's operating schedule stays as is. |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 8.1.1 | the IT intake meeting, or a person or agent role joins or leaves | service | service, it-customer-capability | people, team-plan, connection, permission, service-request | 8.1 |
| 8.1.2 | a goal or product changes, or the phase moves | decision: IT vision | decision: IT vision, it-landscape, service | goal, product, requirement, product-capability, connection, configuration-item, spend-register | B6 or B8 node |
| 8.1.3 | the catalog or a service level changes | it-service-catalog | service, service-level, it-service-catalog, request: communicate IT services | service, goal, team-plan | compiled |
| 8.1.4 | a requirement or opportunity is raised | decision: IT business case | decision: IT business case, transformation roadmap | requirement, service-request, it-landscape, budget, spend-register, goal, project | B6 or B8 node |
| 8.1.5 | a service becomes active, or a service level review falls due | service-level | service-level, service, it-demand-forecast, request: contract | service, spend-register, service-request, incident, obligation, supplier, team-plan | 8.1 |
| 8.1.6 | a function's goals change, or the relationship review falls due | decision: relationship mechanism | decision: relationship mechanism, request: requirement | goal, it-landscape, service, it-service-catalog | B6 or B8 node |
| 8.1.7 | a period ends, or a level is breached | it-service-performance | it-service-performance, decision: breach action, it-performance-report | service-level, incident, service-request, support-case, bug, spend-register | computed |
| 8.2.1 | goals or initiatives change, or the yearly review | decision: technology strategy | decision: technology strategy, architecture-principle, it-alignment | goal, strategic-initiative, constraints, industry-anatomy, connection, configuration-item | B6 or B8 node |
| 8.2.2 | a business case is decided, a concept is promoted, or the budget changes | project | project, decision: IT value criteria, request: resources | goal, budget, spend-register, strategic-initiative, project | venture (0) |
| 8.2.3 | a technology strategy is decided, or a design asks for an exception | architecture-principle | architecture-principle, request: policy exception | constraints, venture-data-model, configuration-item, connection | 8.2 |
| 8.2.4 | the IT intake, or the services in the catalog change kind | decision: service management strategy | decision: service management strategy, it-performance | process, support-policy, goal, service | B6 or B8 node |
| 8.2.5 | a period ends, or spend crosses a line | it-performance | it-performance, it-spend, decision: IT measures and allocation, control, it-performance-report | spend-register, budget, goal, project, service, it-service-performance, connection, control | computed |
| 8.2.6 | a period ends, or a project closes | it-portfolio-value | it-portfolio-value, decision: portfolio adjustment | project, it-spend, budget, goal, service | computed |
| 8.2.7 | the strategic intelligence names a concept, or a research review falls due | decision: promote concept | decision: promote concept | goal, bet, project, industry-anatomy | B6 or B8 node |
| 8.3.1 | the IT intake, a new obligation, or a new connection | decision: IT risk tolerance | decision: IT risk tolerance, request: risk entry, control | obligation, risk, industry-anatomy, constraints, connection, configuration-item | B6 or B8 node |
| 8.3.2 | risk tolerance decided, or a critical service is added | decision: IT resilience strategy | decision: IT resilience strategy, request: risk entry | risk, service, service-level, configuration-item, spend-register | B6 or B8 node |
| 8.3.3 | a new obligation, threat or connection, or the quarterly review | it-threat-assessment | it-threat-assessment, policy, control, request: training, decision: risk reporting | obligation, risk, policy, control, connection, configuration-item, permission | computed |
| 8.3.4 | a critical service changes, or the continuity review falls due | it-continuity-gaps | it-continuity-gaps, request: continuity plan | service, service-level, configuration-item, continuity-plan, risk | computed |
| 8.3.5 | a new obligation, a new connection, or the review falls due | it-security-review | it-security-review, decision: data protection governance, policy | obligation, policy, control, access-grant, permission, connection, configuration-item | computed |
| 8.3.6 | a control test falls due, or an auditor asks | it-compliance-status | it-compliance-status, request: control test, request: corrective action | obligation, control, control-test, audit, connection, permission, change-request | computed |
| 8.3.7 | a release is deployed, or an exercise falls due | change-control-conformance | change-control-conformance, request: continuity plan, request: training | change-request, software-release, continuity-plan, supplier, connection | computed |
| 8.3.8 | a person or role joins, changes or leaves; a service request asks for access; the quarterly review | permission | permission, incident, access-review | people, team-plan, connection, service-request | 8.3 |
| 8.4.1 | the IT intake, or a goal needs data the business does not hold | decision: data objectives and governance | decision: data objectives and governance, data-capability | goal, requirement, knowledge-sources, connection | B6 or B8 node |
| 8.4.2 | onboarding asks whether the business runs on other systems; a connection is declared; a person asks to move a record type | knowledge-sources | knowledge-sources, venture-data-model | connection, goal, product, requirement, system-of-record recommendation | 8.4 |
| 8.4.3 | a new obligation or record type, or the yearly review | data-lifecycle-conformance | data-lifecycle-conformance, policy | obligation, policy, knowledge-sources, venture-data-model | computed |
| 8.4.4 | a sync cadence passes, or a connection fails | information-health | information-health | knowledge-sources, connection, permission | computed |
| 8.5.1 | the IT intake, a decided business case, or a tool is asked for | connection | connection, instruction-file, decision: build or buy, request: policy exception | product, product-capability, requirement, constraints, spend-register, architecture-principle, configuration-item | 8.0 |
| 8.5.2 | a solution is adopted, or a notice of end of life arrives | decision: solution lifecycle | decision: solution lifecycle, connection | product, product-capability, connection, spend-register | B6 or B8 node |
| 8.5.3 | a solution is designed or changed | decision: solution architecture | decision: solution architecture, connection, instruction-file, architecture-conformance, request: policy exception | architecture-principle, configuration-item, constraints, product, requirement, budget, venture-data-model | B6 or B8 node |
| 8.5.4 | a solution architecture is decided, or a requirement is scheduled | request: change | request: change | product, requirement, bug, architecture-principle, instruction-file, venture-data-model | B6 or B8 node |
| 8.5.5 | a bug or support case is assigned to a solution | request: change | request: change | bug, support-case, product, configuration-item | B6 or B8 node |
| 8.6.1 | the first deployment, or outcomes cross a line | decision: deployment standards | decision: deployment standards, policy, deployment-outcomes | process, team-plan, software-release, change-request | B6 or B8 node |
| 8.6.2 | a change is raised | change-request | change-request, request: training, implementation-communications | product, team-plan, configuration-item, service | 8.6 |
| 8.6.3 | a change is planned | change-request | change-request, deployment-schedule | product, bug, obligation, configuration-item, service, connection | 8.6 |
| 8.6.4 | a change is approved and its window opens | software-release | software-release, connection | change-request, configuration-item, fixed-asset, product | 8.6 |
| 8.6.5 | a release is verified | software-release | software-release, request: communications, request: training | change-request, support-policy, support-case, team-plan, service-request | 8.6 |
| 8.7.1 | the IT intake, or the catalog changes | decision: IT delivery model | decision: IT delivery model, request: supplier | goal, product, service, spend-register, budget, supplier | B6 or B8 node |
| 8.7.2 | the first service request, or support load crosses a line | decision: IT support model | decision: IT support model, request: supplier | support-policy, support-case, product, service, team-plan, spend-register | B6 or B8 node |
| 8.7.3 | a service becomes active | decision: operations plan | decision: operations plan | service, process, configuration-item, service-level | B6 or B8 node |
| 8.7.4 | capacity crosses a line, or the budget cycle | infrastructure-capacity | infrastructure-capacity, request: change, request: budget | goal, product, configuration-item, fixed-asset, spend-register, budget | computed |
| 8.7.5 | a period ends, or a case could have run long since the last run | support-demand | support-demand, incident, decision: escalation, request: knowledge article | support-case, support-policy, bug, service-request, supplier, postmortem, team-plan | computed |
| 8.7.6 | a probe or check fails, or a job misses | incident | incident, operations-health | connection, configuration-item, service, continuity-plan, fixed-asset, postmortem | 8.0 |
| 8.7.7 | a release deploys, a device is bought, or a connection is declared | configuration-item | configuration-item, license-usage | fixed-asset, spend-register, obligation, software-release, connection | 8.7 |
| 8.7.8 | a person or agent asks for help, or a connection is failing | service-request | service-request, incident | support-policy, permission, connection, service, people | 8.7 |

## Findings for other views (not changed here)

- The checker script's lowest common ancestor returns the function root for writers in two functions; T8 says the venture. It should return 0 when the first segments differ.
- The light-folded C2.8 placed `venture-data-model` and `instruction-file` under suspicion as type definitions; the schemas on main already say otherwise. Its item 3 can be closed.
- C2.9's line for 9.8.1 to 9.8.3 ("each writes the permission and rule configuration it governs, owned by the function it governs") contradicts T5 and R4. Under R4, 9.8 raises requests to 8.3.8 and permission stays one type with one owner.
- `functions/it/README.md` lists eight record types; `record-types.json` holds nine (it leaves out `instruction-file`), and `connection` and `permission` live in `records/` rather than the catalog. The README and the code disagree.
- `data-model.json` gives `bug` to Products; the re-derived C2.1 table gives it to Customer service. One of them should change.
- With 8.1 writing service-level beside Service delivery's 5.1, the placement rule puts it at the venture, and C2.5 says so.
- Making project a venture-owned type (T8 over 13.2.3 and 8.2.2) moves its route from `capabilities/projects` to a record of its own under the venture (EE-675); C2.13 must agree.

