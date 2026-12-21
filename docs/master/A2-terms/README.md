# A2 Terms

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Context |
| Layer (MOF) | M1, context (the business and its surroundings) |
| Platform (MDA, relative) | Independent of the Naive platform and the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | architecture definition |
| Verification method | inspection (Torian, 02:06Z card) |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 24 Terms (decided 02:06Z) |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

## Terms

| Term | Meaning | Source |
|---|---|---|
| organization | the people and their roles; outside the box, inside only as roles and pointers | ISO 9000:2015 3.2.1 |
| enterprise | the whole undertaking being modelled, possibly several legal entities | ISO 15704 |
| company | a legal entity; outside, pointed to | law |
| firm | not used as a name; cited for why functions exist | Coase 1937 |
| business | the word users see | decided earlier |
| venture | level 0, the versioned model of one enterprise | decided 02:06Z |
| element | any of levels 1 to 6 ([B1](../B1-levels-0-to-6/README.md)) | decided 2026-12-14 |
| box | a digital twin of one organization that also serves as its system of record, kept by [event sourcing](ref:fowler-2005-event-sourcing). On the hosted Naive platform a box is a tenant ([A1](../A1-the-box-and-its-zones/README.md)). A box on an IDEF0 diagram is always written "IDEF0 box"; a business's A-0 IDEF0 box is its venture | decided by Torian 2026-12-17 08:54Z (EE-383); replaces the 2026-12-14 meaning "a box on an IDEF0 diagram" |
| digital twin of an organization | a live software model of an organization, kept in step with it, used to see and change how it runs | Gartner, "digital twin of an organization" (DTO) |
| system of record | the authoritative source for a set of facts; other copies defer to it | common usage in enterprise architecture |
| event sourcing | every change to state is stored as an event in an append-only log, and current state is derived by replaying that log | Martin Fowler, "Event Sourcing" (2005) |
| tenant | one isolated customer of a multi-tenant service; its data, keys and limits are kept apart from every other tenant's | NIST SP 800-145, resource pooling in a multi-tenant model |
| platform | what something is realized on, always named: the Naive platform (interprets every business's box), the Effect platform (Effect, Node, SQL), a harness platform. Never bare | OMG MDA Guide rev 2.0; decided 03:46Z (option B) |
| harness | an adapter at the box's boundary that carries a person's signed acts in and runs agent work; outside the box and the Naive platform | decided 2026-12-14 10:21Z |
| mechanism | whatever performs the work (IDEF0); outside the box | IEEE 1320.1; decided 2026-12-14 |
| operator | whoever performs the business's operations: a person or a digital worker, acting through a role ([B14](../B14-operators/README.md)). Never a deployment's on-call staff or a channel provider | ISO/IEC/IEEE 15288; decided 2026-12-15 14:49Z |
| operators | the cross-cutting category of actors: roles, holdings, person pointers, digital workers; not a function | decided 2026-12-15 11:50Z |
| holding | one person or worker holds one role in one business, with limits, a sponsor when delegated, and a pinned template version ([B14](../B14-operators/README.md)) | [ArchiMate](ref:archimate) 3.2 assignment; decided 2026-12-15 14:49Z |
| door | the one admission point of a box on the Naive platform: every act and write enters through it, and it runs the checks in order ([B12](../B12-authority-and-threat-model/README.md)). It also resolves the owner of a requested record type ([B8](../B8-inputs-import-fail-request/README.md)) | decided 2026-12-15 13:45Z |
| router | the part of the door that sends an admitted act to the node it moves | decided 2026-12-15 13:45Z |
| gate | the part of the door that holds a draft until a person or a rule accepts it | decided 2026-12-15 13:45Z |
| snapshot | a frozen copy that leaves the box (an export, a sent document), kept as evidence ([B4](../B4-output-types-and-derivation/README.md)) | decided 2026-12-15 13:45Z |
| working copy | an editable copy of a rendered document kept inside the box, whose bound passages track their records ([B9](../B9-documents-and-snapshots/README.md)) | decided 2026-12-15 13:45Z |
| business folder | a business's records at rest, outside any box, in the layout and schemas the conventions set; its states are claims until a replay into a box ([B18](../B18-the-business-folder/README.md)) | decided 2026-12-16 17:26Z |

## Requests from other views

R-N1 from [the Nouns view](../B17-nouns-definitions-and-metrics/README.md#6b-the-noun-kind-ee-382-ee-398), waiting on this view's person: publish the term engine's verdict per text hash, so a noun's admission can check that the text a person admits is the text that passed.

## Folded out of this view
- Torian's yes 2026-12-17 08:54Z (EE-383): "box" now means a digital twin of one organization that also serves as its system of record, kept by event sourcing, and a tenant on the hosted Naive platform. A box on an IDEF0 diagram is written "IDEF0 box". Added digital twin of an organization, system of record, event sourcing and tenant. This replaces the 04:43Z reading below.
- Torian's yes 2026-12-15 14:49Z: added operator, operators and holding (B14).
- Torian's yes 2026-12-15 13:45Z (pstack review renames): added door, router and gate (one admission point and its two named parts), and split snapshot (frozen, leaves the box) from working copy (editable, inside).
- Added the terms decided before 02:06Z that the master design uses everywhere: element, box (with its one exception), harness, mechanism.
- Added "platform" with the relative definition (option B, 03:46Z).
- (confirmed by Torian 04:43Z, replaced 2026-12-17 by EE-383) "the box" is read as the IDEF0 A-0 box, so A1's use of "the box" for one business's data stays within the "box only on IDEF0 diagrams" rule. Without that reading, A1 would break the rule.
