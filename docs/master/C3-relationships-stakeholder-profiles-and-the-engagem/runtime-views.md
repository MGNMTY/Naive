# C3 Relationships, stakeholder profiles and the engagement program: runtime views 7.1 and 7.2

Up: [the C3 view](README.md#runtime-views)

Companion to [the C3 view](README.md). Runtime views 7.1 and 7.2, moved here word for word on 2026-12-21.

### 7.1 A solo founder with no investors gets prospects

Trigger: the founder runs Establish strategic vision (1.1.4). Everything inside runs where the venture runs.

```mermaid
sequenceDiagram
  box Outside
    participant Fo as Founder
  end
  box Venture
    participant R as Router (Naive platform) and timeline
    participant S as 1.1 (1.1.4.2)
    participant X as 12 External relationships
  end
  S->>R: read role coverage for investor
  Note over S,R: coverage investor: unchecked (not built)
  S->>Fo: anyone already, anyone in mind, or no one?
  Fo->>R: signed act: no one, and yes to help
  Note over R: coverage investor: checked-none
  S->>R: write stakeholder profile (investor), draft
  Fo->>R: signed act: approve profile
  Note over R: profile investor: draft to approved (document lifecycle built; record type not built)
  R->>X: request (B8): find parties matching the investor profile
  X->>R: propose 3 relationships from the founder's network export
  Note over R: relationship x3: proposed
  Fo->>R: signed act: accept 2, drop 1
  Note over R: 2 prospect, 1 dropped; coverage investor: has
  alt accept leaves coverage at checked-none (TLC StaleCoverage)
    Note over R: refused by design: coverage is derived from the relationships on every read, never stored
  end
```

End state: an approved investor profile, two prospects, coverage `has`. Nobody was contacted; that is the founder's next act.

### 7.2 First meeting, a warm introduction, and an agent that tries to commit

```mermaid
sequenceDiagram
  box Outside
    participant Fo as Founder
    participant In as Investor
  end
  box Venture
    participant R as Router (Naive platform) and timeline
    participant X as 12 External relationships
    participant A as Agent (worker of 12)
  end
  Fo->>R: signed act: contact (email through the founder's connection)
  Note over R: relationship: prospect to contacted
  In->>Fo: meeting held
  Fo->>R: signed act: minutes; next step "partner meeting Friday"; introduction to Dana
  Note over R: relationship: contacted to engaged (evidence); alignment (derived): partly
  R->>X: new party Dana, relationship proposed, introduced_by this investor
  A->>R: commit the investor
  alt agent commits (TLC AgentCommits)
    R-->>A: refused, rule person-originates; status unchanged
  end
  Fo->>R: signed act: commit, SAFE signed and entered in ownership
  Note over R: relationship: engaged to committed
  loop each quarter
    R->>X: no update sent this quarter?
    Note over R: cause overdue on the relationship, state stays committed (TLC LapseCommitted refused)
  end
```

Credentials: outreach uses the founder's own connection; no credential enters a record. Money: the SAFE is the founder's signed act, recorded by Finance in the cap table.
