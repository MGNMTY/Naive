# The outside: accounts, doors and where facts live

Companion to [the outside boundary view](README.md). Torian agreed these points on 2026-12-15 (07:20Z to 07:24Z, and three decided questions at 07:41Z). None of it is built beyond what [the operators view](../B14-operators/README.md) already states for the person pointer.

## Doors

- The web app, the CLI and MCP are doors onto the same box. An edit in the web app is a signed act through the router. There is no two-way sync between the web app and the box.
- A user who only uses the CLI gets the same model. The box still lives on the Naive platform (card, 07:33Z).

## Where a fact lives

| Fact | Lives in | Owner |
|---|---|---|
| Team members, roles, teams, reporting lines | the box | Human capital |
| Cofounders, board seats | the box | governance, at the venture level |
| Investors, cap table | the box | Finance |
| Login identity, passkeys, sessions, subscription billing | the Naive platform, as an account | the Naive platform |

The Naive platform authenticates. Authorization comes from the box's role records, and enforcement reads the box and copies nothing.

Where an account and the list of businesses are kept, and what is never kept there, is on [the hosted platform's page](../D13-hosted-platform/accounts-and-businesses.md) (2026-12-23, not verified).

## Account and person pointer

An account on the Naive platform maps to a person pointer in a box. The pointer's lifecycle is invited, joined, suspended, removed, as [the operators view](../B14-operators/README.md) states it. Suspending or removing a person revokes that person's workers' outside credentials in the same act.

```mermaid
flowchart LR
  subgraph Platform["The Naive platform"]
    ACC["Account: login, passkeys, sessions, billing"]
  end
  subgraph Box1["Box of business A"]
    P1["Person pointer"] --> H1["Holdings of roles"]
    H1 --> W1["Workers and their outside credentials"]
  end
  subgraph Box2["Box of business B"]
    P2["Person pointer"]
  end
  ACC -->|maps to| P1
  ACC -->|maps to| P2
  ACC -.->|"account status reaches the box only as an act"| P1
  P1 -->|"suspend or remove: revoke in the same act"| W1
```

## Decided 2026-12-15 07:41Z

1. **One person in several businesses.** One account, and a person pointer in each box. A portfolio view is compiled on the Naive platform. It is read-only and never writes across boxes.
2. **Guests** (investors, advisors, counsel). A guest role with a disclosure ceiling, live or by snapshot. The data room is a guest's view of the box.
3. **Digital workers in the org chart.** Shown beside people, marked as agents, with the role each fills and the person it answers to. A worker has worker tokens only and no platform account.

The org chart is a Compiled view of team and role records. It is edited object-first and never configured twice.

## Sync with outside systems

- An outside system, such as a cap table service, writes synced records straight into the box through a connection, with origin graded original.
- Outbound sync exists only toward an external system of record, such as provisioning accounts in a workspace or chat tool. It is declared per record type.

## Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). No row is bound yet.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| AC-1 | If the door authorizes an act, then it read the box's role records and no account record of the Naive platform. | code predicate | `none: not built` |
| AC-2 | If a person pointer is suspended or removed, then that person's workers' outside credentials are revoked in the same act. | model invariant | `none: not built` |
| AC-3 | If an account on the Naive platform's status changes, then it reaches the box only as an act through the door. | code predicate | `none: not built` |
| AC-4 | If a portfolio view is shown, then it wrote to no box. | code predicate | `none: not built` |
| AC-5 | If a guest reads a record, then the record's disclosure level is at or under the guest role's ceiling. | code predicate | `none: not built` |
| AC-6 | If a record is synced outward, then its record type declares that outside system as its system of record. | code predicate | `none: not built` |
