# Nouns, definitions and metrics: runtime views

Companion to [the nouns view](README.md). The three sequence diagrams, moved here word for word on 2026-12-21.

## Runtime view: a metric breaches and the owner is asked

Trigger: a source record of a KPI changes.

```mermaid
sequenceDiagram
  box Hosted
    participant D as Door
    participant C as Compute (code)
    participant M as Metric node
    participant R as Request
  end
  box Outside
    participant P as Owner (person)
  end
  D->>C: source record written (version 7)
  Note over M: reading stale (derived)
  C->>M: reading appended, inputs v7, value in breach band
  Note over M: derived state: breach
  M->>R: one request to the owning element
  Note over R: open
  C->>M: recompute on the next change, still breach
  Note over R: still one request (OneRequest). A request per reading breaks it (MetricBreachEveryReading)
  P->>D: acknowledge, decide the response (signed act)
  Note over R: closed. No new request while the breach lasts
  alt state stored instead of derived (MetricBreachStored)
    D->>C: source changes after the breach
    Note over M: stored state still says breach on stale inputs: refused by deriving the state
  end
  Note over C,M: not built
```

End state: the owner has one request per breach. What they see is computed from fresh readings under the current definition.

## Runtime view: a design needs a noun, and a person admits it

Trigger: a design draft needs a word the catalog lacks. Everything runs in this repository and its CI. People: Torian.

```mermaid
sequenceDiagram
  box Repository and CI
    participant T as design thread (agent)
    participant F as noun file
    participant K as check-nouns (CI)
    participant E as EE decision
  end
  box Outside
    participant P as Torian
  end
  T->>F: propose nouns/<slug>.json, no admitted_by
  Note over F: noun: absent to proposed
  T->>K: the pull request runs the checks
  K->>F: term engine and catalog checks on text hash h1
  Note over F: verdict pass for h1 (derived)
  K-->>T: pass: a design may cite a proposed noun
  T->>P: decision card: admit the noun?
  P->>E: answers yes on the card
  Note over E: decision: open to decided, agreed_by his card
  T->>F: admitted_by names the decision, in the same pull request
  K->>F: the decision is decided and the verdict hash equals h1
  Note over F: noun: proposed to admitted
  alt code cites a proposed noun (todaygate.cfg)
    T->>K: a pull request adds the proposed noun to a kind contract's terms
    K-->>T: fail: CodeUsesAdmitted. Today the gate passes it, because only retired is refused
  end
  Note over T,K: not built: the noun files, the derived state and the five check rules
```

End state: the noun is admitted, and kind contracts may cite it. A person saw one card. On the failure path the pull request fails, so no code cites a word a person has not agreed. No loop: a proposal nobody answers waits (gap question 5).

## Runtime view: the failure paths the model found

Each `alt` below is one TLC bug path from [models/noun](models/noun/README.md), walked in this repository, with how the design refuses it. Everything runs in pull requests and CI. Torian is the only person.

```mermaid
sequenceDiagram
  box Repository and CI
    participant A as agent (any thread)
    participant F as noun files
    participant K as check-nouns (CI)
    participant E as EE decision
  end
  alt an agent admits (agentadmits.cfg, 3 steps)
    A->>F: propose a noun, the checks pass
    A->>F: write admitted_by with no decided decision
    K-->>A: fail: OnlyPersonAdmits, admitted_by names no decision a person decided
    Note over F: noun stays proposed
  else admit without the checks (noengine.cfg, 2 steps)
    A->>F: propose a noun
    E->>F: a person's decision admits it before the checks ran on this text
    K-->>A: fail: AdmittedPassedEngine, no passing verdict for this text hash
    Note over F: noun stays proposed until the checks pass
  else retire and keep the uses (retirekeepsuses.cfg, 8 steps)
    E->>F: a person retires noun a onto noun b
    A->>K: the same pull request leaves a in a kind contract's terms
    K-->>A: fail: CodeUsesAdmitted and DesignUsesLive, a retired noun is still cited
    Note over F: the retire lands only with every use moved to b
  else retire a replacement without re-pointing (norepoint.cfg, 11 steps)
    E->>F: a retired onto b, later b retired onto c
    K-->>A: fail: ReplacementLive, a points at retired b
    Note over F: the retiring change re-points a to c
  else reopen while cited (reopencited.cfg, 5 and 8 steps)
    E->>F: a person reopens b's admission while code cites b, or while a points to b
    K-->>A: fail: the uncited guard refuses the reopen
    Note over F: b stays admitted; a retire is the way out
  end
  Note over A,K: not built: the five check rules and the noun files
```

End state on every path: the pull request fails, nothing merges, and every noun keeps the state it had.
