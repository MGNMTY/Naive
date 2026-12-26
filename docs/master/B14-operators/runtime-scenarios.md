# B14 Operators: runtime scenarios

Up: [B14 Operators](README.md)

This is section 8 (Runtime view) of the earlier view, moved word for word out of [B14 Operators](README.md#6-runtime-view) to keep the view README under the 32 KB budget.

Every step runs on the hosted Naive platform unless it says otherwise (2026-12-15 07:33Z: no local boxes).

## Scenario 1. First run: a solo founder starts a business

Trigger: the founder creates the business. Actors: the founder, the door. End state: one operator, the founder as CEO. Every decision goes to them.

1. The founder signs the create act on their device. The door admits it. Venture: absent to created.
2. In the same act, the founder's holding of the CEO role: absent to held, pinned to the current CEO template version.
3. No other holding is proposed. Every decision raised later in any function's scope is addressed to its role, finds no person holder and goes to the CEO's inbox (rule 5).

```mermaid
sequenceDiagram
  box Local
    participant F as Founder (device key)
  end
  box Hosted, the Naive platform
    participant D as Door
    participant I as CEO decision inbox (derived)
  end
  F->>D: signed create act
  Note over D: venture: absent to created. CEO holding: absent to held (pinned v1)
  D-->>I: later decisions with no person holder go here
```

## Scenario 2. Main path: a need is found and a CFO is added

Trigger: the decision load detector finds that Finance decisions reaching the CEO passed the line the business set. Actors: the detector (code), the founder, P.

1. The detector's read raises a proposal: "you may need a CFO", with the evidence (the decisions it counted). Proposal decision: absent to recommended, addressed to the CEO.
2. The founder signs the appointment: role CFO, holder P's pointer, limits within the CFO role configuration. CFO holding: absent to proposed to held, pinned to the current template version.
3. A Finance decide step raises a decision addressed to the CFO role. Decision: absent to recommended, addressed to CFO. It shows in P's inbox.
4. P signs the decide act. The door checks idempotence, P's signature, P's pointer joined, P's CFO holding held, and the act within its limits. Decision: recommended to decided.
5. Failure (bug path 3, refused): P's holding was suspended after the raise. The door resolves the role at decide time, refuses P's act with a typed error, and the decision climbs to the CEO.

```mermaid
sequenceDiagram
  box Hosted, the Naive platform
    participant X as Detector (code)
    participant D as Door
    participant S as Step runner
  end
  box Local
    participant F as Founder (device key)
    participant P as P (device key)
  end
  X->>D: proposal: you may need a CFO (with evidence)
  Note over D: proposal decision: absent to recommended, addressed to CEO
  D-->>F: card in the CEO inbox
  F->>D: signed appointment of P as CFO
  Note over D: CFO holding: proposed to held (pinned to current template)
  S->>D: raise decision, addressed to role CFO
  Note over D: decision: absent to recommended
  D-->>P: card in the CFO inbox
  P->>D: signed decide act
  alt P's CFO holding is held and the act is within limits
    Note over D: decision: recommended to decided
  else P was suspended after the raise
    Note over D: refused, typed error. decision climbs to the CEO
    D-->>F: card in the CEO inbox
  end
```

## Scenario 3. Loop: a digital worker's scheduled run

Trigger: the schedule on a worker holding (a weekly cash report the CFO delegated). Actors: the agent runtime, the model provider (outside). The loop ends when the program finishes, the run's budget is spent, or the holding is no longer held.

1. Each turn, the runtime reads the worker holding and its sponsor's holding from the box. Worker holding: held, read only.
2. At start, the run's budget is set no higher than what is left of the holding's budget (rule 10).
3. A model step calls the model port with the holding's adapter (outside. The business's own key through the gateway, or ours by choice. The spend is metered). The model's answer is a proposal and never picks the next step.
4. The worker's write goes to the door, which checks the worker's own holding: held, unexpired, within limits. A person-only act is held at the gate for a person.
5. Failure: the sponsor's holding is suspended mid-run. Rule 8 suspends the worker holding in the same act, and the worker's outside credential is revoked in that act ([B12](../B12-authority-and-threat-model/README.md) section 6). The next write is refused and the run parks. Nothing it wrote before is undone.

```mermaid
sequenceDiagram
  box Hosted, the Naive platform
    participant R as Agent runtime
    participant D as Door
  end
  box Outside
    participant M as Model provider
  end
  loop until the program ends, the run budget is spent, or the holding is not held
    R->>D: read worker holding and sponsor holding
    R->>M: model step (holding's adapter, metered)
    M-->>R: answer (a proposal)
    R->>D: write
    alt worker holding held and within limits
      Note over D: target node moves
    else sponsor was suspended
      Note over D: worker holding: held to suspended in the sponsor's act. write refused, credential revoked
    end
  end
```

## Scenario 4. The TLC bug path, refused: a worker outlives its sponsor

Bug path 1 without rule 8: P is appointed CFO, delegates payments to a worker, and is suspended. The worker pays and the door admits it, because the worker's own holding still reads held. With rule 8, the act that suspends P also moves the worker holding from held to suspended, so the payment is refused with a typed error.

## Scenario 5. A solo founder approves a payment they also record

Trigger: the founder, as CEO, approves a payment, and as the only person also records it. Separation of duties cannot hold. The door admits the act, records the conflict on the timeline and applies the business's compensating control: the act takes effect after the set delay, and a worker reviewer flags anything unusual for the founder. The worker decides nothing here. When a second person joins, the separation conflict detector proposes splitting the duty.

## Scenario 6. A lead agent tries to make a role durable (the AgentPromotes bug path)

Trigger: the IT lead adopted a bookkeeping role as temporary and now tries to make it durable. The role kind refuses the agent's promote, because only a person makes a role durable (`DurableNeedsPerson`). The lead proposes the promotion instead, and a person accepts the promote-role decision. Node: role, temporary to durable. Without the refusal (`AgentPromotes.cfg` of [`Role.tla`](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/role/Role.tla)), a role becomes durable with no person, in one step after adoption. The role's build contract is [the role contract](kinds/role.json) (D11, EE-348).

The design gives `propose` to code (a detector or a lead's draft) and `adopt` to a person. The code opens both to anyone, so an agent's adopt is held for a person.

## Design chart (chart.cfg)

Design chart from `chart.cfg`:

```mermaid
stateDiagram-v2
  direction LR
  state "At the same time" as all {
    state "CFO holding" as r0 {
      s0: Not held
      s1: Not held, need found
      s2: Proposed
      s3: Held
      s4: Ended
      s5: Suspended
      [*] --> s0
      s0 --> s1: a detector finds a need for a CFO
      s1 --> s2: code proposes P as CFO
      s2 --> s3: the founder signs the appointment
      s3 --> s4: P's holding ends, and its worker with it
      s3 --> s5: P's holding is suspended, and its worker with it
      s5 --> s3: P's holding is resumed
      s5 --> s4: P's holding ends, and its worker with it
    }
    --
    state "Digital worker" as r1 {
      s6: No worker
      s7: Acting
      s8: Ended
      s9: Suspended
      [*] --> s6
      s6 --> s7: P delegates part of the holding to a worker [when CFO holding is Held]
      s7 --> s8: P's holding ends, and its worker with it or the worker is ended
      s7 --> s9: the worker is suspended or P's holding is suspended, and its worker with it
      s8 --> s7: P delegates part of the holding to a worker [when CFO holding is Held]
      s9 --> s7: the worker is resumed [while P holds]
      s9 --> s8: P's holding ends, and its worker with it or the worker is ended
    }
    --
    state "Decision" as r2 {
      s10: No decision
      s11: Open, with the CEO (founder)
      s12: Decided
      s13: Open, with the CFO role
      [*] --> s10
      s10 --> s11: a decision is raised with no person holding CFO, so it goes to the CEO
      s11 --> s12: the founder decides
      s10 --> s13: a decision is raised to the CFO role [when CFO holding is Held]
      s13 --> s12: P decides as CFO [when CFO holding is Held]
      s13 --> s11: the CFO is not holding or does not answer in time, so it climbs to the CEO
    }
  }
```
