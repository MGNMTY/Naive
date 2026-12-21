---- MODULE Noun ----
\* The noun node kind of the Nouns view. State is derived from facts, never stored.
EXTENDS FiniteSets
CONSTANTS N, None,
  AgentMayAdmit,        \* FALSE in the design: only a person admits
  CodeMayUseProposed,   \* FALSE in the design: code may cite only an admitted noun (TRUE is today's gate)
  AdmitNeedsEngine,     \* TRUE in the design: admit only after the term engine's checks pass
  RetireMovesUses,      \* TRUE in the design: the retire act moves every use to the replacement
  RetireRepoints,       \* TRUE in the design: nouns retired onto n are re-pointed when n retires
  ReopenWhileCited      \* FALSE in the design: a person may reopen an admission only while no code cites it and no retired noun points to it
VARIABLES exists, admittedBy, rejected, replacedBy, engineOK, code, design
vars == <<exists, admittedBy, rejected, replacedBy, engineOK, code, design>>

State(n) ==
  IF ~exists[n] THEN "absent"
  ELSE IF rejected[n] THEN "rejected"
  ELSE IF replacedBy[n] # None THEN "retired"
  ELSE IF admittedBy[n] # "none" THEN "admitted"
  ELSE "proposed"

Init ==
  /\ exists = [n \in N |-> FALSE]
  /\ admittedBy = [n \in N |-> "none"]
  /\ rejected = [n \in N |-> FALSE]
  /\ replacedBy = [n \in N |-> None]
  /\ engineOK = [n \in N |-> FALSE]
  /\ code = {}
  /\ design = {}

\* anyone, an agent's draft held for review
Propose(n) ==
  /\ State(n) = "absent"
  /\ exists' = [exists EXCEPT ![n] = TRUE]
  /\ UNCHANGED <<admittedBy, rejected, replacedBy, engineOK, code, design>>

Amend(n) ==
  /\ State(n) = "proposed"
  /\ engineOK' = [engineOK EXCEPT ![n] = FALSE]
  /\ UNCHANGED <<exists, admittedBy, rejected, replacedBy, code, design>>

\* code: the term engine and the catalog checks pass on the current text
EngineCheck(n) ==
  /\ State(n) = "proposed" /\ ~engineOK[n]
  /\ engineOK' = [engineOK EXCEPT ![n] = TRUE]
  /\ UNCHANGED <<exists, admittedBy, rejected, replacedBy, code, design>>

Admit(n, who) ==
  /\ State(n) = "proposed"
  /\ who = "person" \/ AgentMayAdmit
  /\ engineOK[n] \/ ~AdmitNeedsEngine
  /\ admittedBy' = [admittedBy EXCEPT ![n] = who]
  /\ UNCHANGED <<exists, rejected, replacedBy, engineOK, code, design>>

\* person; the same change drops the designs that cited it
Reject(n) ==
  /\ State(n) = "proposed"
  /\ rejected' = [rejected EXCEPT ![n] = TRUE]
  /\ design' = design \ {n}
  /\ code' = code \ {n}
  /\ UNCHANGED <<exists, admittedBy, replacedBy, engineOK>>

UseInDesign(n) ==
  /\ State(n) \in {"proposed", "admitted"} /\ n \notin design
  /\ design' = design \cup {n}
  /\ UNCHANGED <<exists, admittedBy, rejected, replacedBy, engineOK, code>>

UseInCode(n) ==
  /\ State(n) = "admitted" \/ (CodeMayUseProposed /\ State(n) = "proposed")
  /\ n \notin code
  /\ code' = code \cup {n}
  /\ UNCHANGED <<exists, admittedBy, rejected, replacedBy, engineOK, design>>

Moved(s, n, m) == IF RetireMovesUses /\ n \in s THEN (s \ {n}) \cup {m} ELSE s

\* person; m is the admitted noun that replaces n
Retire(n, m) ==
  /\ n # m /\ State(n) = "admitted" /\ State(m) = "admitted"
  /\ replacedBy' = [k \in N |->
        IF k = n THEN m
        ELSE IF RetireRepoints /\ replacedBy[k] = n THEN m
        ELSE replacedBy[k]]
  /\ code' = Moved(code, n, m)
  /\ design' = Moved(design, n, m)
  /\ UNCHANGED <<exists, admittedBy, rejected, engineOK>>

\* person, through the Decisions view's reopen of the admission decision
Reopen(n) ==
  /\ State(n) = "admitted"
  /\ ReopenWhileCited \/ (n \notin code /\ \A k \in N : replacedBy[k] # n)
  /\ admittedBy' = [admittedBy EXCEPT ![n] = "none"]
  /\ UNCHANGED <<exists, rejected, replacedBy, engineOK, code, design>>

Done == UNCHANGED vars

Next ==
  \/ \E n \in N : Propose(n) \/ Amend(n) \/ EngineCheck(n) \/ Reject(n)
                  \/ UseInDesign(n) \/ UseInCode(n) \/ Reopen(n)
                  \/ \E w \in {"person", "agent"} : Admit(n, w)
                  \/ \E m \in N : Retire(n, m)
  \/ Done

Spec == Init /\ [][Next]_vars

OnlyPersonAdmits == \A n \in N : admittedBy[n] \in {"none", "person"}
AdmittedPassedEngine == \A n \in N : admittedBy[n] # "none" => engineOK[n]
CodeUsesAdmitted == \A n \in code : State(n) = "admitted"
DesignUsesLive == \A n \in design : State(n) \in {"proposed", "admitted"}
ReplacementLive == \A n \in N : State(n) = "retired" => State(replacedBy[n]) = "admitted"
====
