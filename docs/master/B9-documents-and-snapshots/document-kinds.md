# Documents and snapshots: renderings, document kinds, issuance and exports

Companion to [the documents and snapshots view](README.md). It holds the definition of a document kind and its 19 parts, the three ways a kind is issued, the three kinds of rendering and the three kinds of export. Torian agreed these part by part on 2026-12-15 (07:07Z to 07:41Z). Of this page only DK-1 is built, and the README's open work owns the rest.

## Renderings

A rendering presents records to a person and adds no facts. It reads only what its declaring element receives. There are three kinds.

| Kind | What it is | Issued | Snapshot |
|---|---|---|---|
| Document kind | a Compiled output meant to be read (below) | yes, by its issuance | at issue and at export |
| View kind | live and interactive: a pipeline board, a table, a calendar, an org chart, a decision queue | never | only when exported |
| Message kind | sent through a channel: a digest, an investor update email, a reminder, an approval request | every send | every send is evidence |

A view kind has these parts: the record types shown, the layout kind (table, board, calendar, tree, timeline), the default filter and grouping, the actions offered (generated from each kind's statechart), the audience and the disclosure ceiling. The saved views of [the output types view](../B4-output-types-and-derivation/README.md) are its instances.

Where each part lives:

- The definition is Naive platform code, declared by the element that owns the records.
- The realization is the web app (views), the renderer (document exports) or a channel (messages).
- Instances and settings (saved views, issues, sent messages) are in the box.

A customer relationship tool is a set of view kinds over records the functions own, realized in the web app. "The Naive platform" is the whole hosted system. "The web app" is one door into it, beside the CLI, MCP and the plugin.

```mermaid
flowchart TD
  R[Rendering: presents records, adds no facts] --> D[Document kind]
  R --> V[View kind]
  R --> M[Message kind]
  D --> I{Issuance}
  I --> L[Living: one current version]
  I --> P[Periodic: one issue per period]
  I --> E[Event-triggered: one issue per event]
  P --> X[Issue: fixed, evidence in the disclosure log]
  E --> X
  V -->|exported| S[Snapshot]
  M -->|sent| S
  X --> S
```

## Document kind

A document kind is the definition of a Compiled output meant for a person to read: what it is for, who reads it, which records it binds, and how it is laid out, rendered, issued and approved. It holds no facts of its own.

| Group | Parts |
|---|---|
| Identity and meaning | 1 name and definition. 2 class: master, one per process group, or key, declared by a function ([README, section 4.1](README.md#41-two-kinds-of-document-one-kind-of-view)). 3 genre, with its standard outline, starting with the genres the 57 catalog kinds need. 4 purpose |
| Readers | 5 audiences, with a variant per audience under the disclosure levels. 6 reading mode: read alone, presented, scanned or signed |
| Content | 7 sections bound to record types and fields, or to a compiled rule. 8 prose passages a person writes, with a wording lock per passage. 9 missing-content behaviour: the missing-record chain of [the inputs view](../B8-inputs-import-fail-request/README.md) |
| Form | 10 formats and rungs. 11 length. 12 style sources |
| Lifecycle and authority | 13 lifecycle. 14 who approves, and whether it is signed. 15 snapshot rule: content hash, cited records with versions, audience. 16 disclosure ceiling |
| Use | 17 instrument of: the elements that use it as a mechanism, generated. 18 freshness, for living kinds only. 19 issuance |

## Issuance

| Issuance | Meaning | Examples |
|---|---|---|
| Living | one current version, kept up to date. Freshness applies | business plan, org chart, operating procedure |
| Periodic | a new issue per reporting period on the fiscal calendar, with a due offset and the source of the cadence: an agreement's obligation, a law, or the business's policy | a report each period |
| Event-triggered | issued when something happens | board resolution, incident report, offer letter |

Each issue of a periodic or event-triggered kind is an instance: drafted, in review, issued. At issue it is fixed and is evidence in the disclosure log. A correction is an amended issue that cites the original. A periodic issue binds derived records keyed by period (the third quarter's figures), so it can be reproduced exactly.

Open decision for a person: the [document kind contract](kinds/document.json) has the rungs missing, drafted, approved, stale and published, and no state named in review, issued or superseded. Either an issue rides the existing rungs, with issued meaning the approved rung plus fixity, or an issue becomes its own node kind. Until that is decided, the issue lifecycle has no statechart model.

## Exports

The box lives only on the Naive platform (Torian's card, 2026-12-15 07:33Z). Everything that leaves is a snapshot and is evidence in the disclosure log.

| Export | Holds | Authority |
|---|---|---|
| Document export | a rendered document: PDF, DOCX or slides | none: a copy |
| Data export | records as JSON with their schemas, as of a moment, complete and machine-readable (data portability, GDPR Article 20) | none: a copy |
| Archive export | records plus the timeline, signed, for exit or audit | none: a copy |

None of these is a box. A box is the live door, roles, timeline and machine. Bringing data in is an import, replayed through the door as acts.

## Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). DK-1 is bound, and no other row is bound yet.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| DK-1 | If a section of a document kind shows a fact, then the section binds a record type and field, or a compiled rule. | code predicate | `packages/naive/src/checks/check-documents.ts` (`sectionErrors`) |
| DK-2 | If a rendering reads a record, then its declaring element receives that record. | code predicate | `none: not built` |
| DK-3 | If a document kind is periodic, then it names its cadence, its due offset and the source of the cadence. | code predicate | `none: not built` |
| DK-4 | If an issue is issued, then every later write to it is refused, and a correction is a new issue that cites it. | model invariant | `none: open decision` |
| DK-5 | If a periodic issue is issued, then every derived record it binds is keyed by its period. | code predicate | `none: not built` |
| DK-6 | If anything leaves the box, then a snapshot of it stands in the disclosure log with its content hash, its cited records with versions, and its audience. | code predicate | `none: not built` |
| DK-7 | If a view kind offers an action, then the action is an event of the shown kind's statechart. | code predicate | `none: not built` |
| DK-8 | If a message is sent, then the send is recorded as evidence. | code predicate | `none: not built` |
| DK-9 | If a document kind is approved or issued, then the approver its part 14 names acted, and that approver is a person. | person's act | `none: not built` |
