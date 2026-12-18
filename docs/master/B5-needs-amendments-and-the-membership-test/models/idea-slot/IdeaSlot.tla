---- MODULE IdeaSlot ----
\* The slots of one idea profile (EE-279): empty, unconfirmed, confirmed.
\* Anyone writes down a reading of the person's words. Only the person sets, confirms or clears a slot.
\* A confirmed slot has no read row, so a reading never overwrites what the person stood behind.
CONSTANTS Slots, AgentConfirmRefused, ConfirmedHasNoRead, QuoteGuard, SureGuard

VARIABLES st, src, quoted, sure, confirmedBy, stood

vars == <<st, src, quoted, sure, confirmedBy, stood>>

Init == /\ st = [s \in Slots |-> "empty"] /\ src = [s \in Slots |-> "none"]
        /\ quoted = [s \in Slots |-> FALSE] /\ sure = [s \in Slots |-> "none"]
        /\ confirmedBy = [s \in Slots |-> "none"] /\ stood = [s \in Slots |-> FALSE]

\* a reading lands, from the judge, an agent or a person typing it in; source inferred or person,
\* with or without the words it was read from, and at a confidence below the no line, between the lines or above yes
Read(s, from, q, c) ==
  /\ IF ConfirmedHasNoRead THEN st[s] \in {"empty", "unconfirmed"} ELSE TRUE
  /\ (QuoteGuard => (from = "person" \/ q))
  /\ (SureGuard => (from = "person" \/ c # "low"))
  /\ st' = [st EXCEPT ![s] = "unconfirmed"] /\ src' = [src EXCEPT ![s] = from]
  /\ quoted' = [quoted EXCEPT ![s] = q] /\ sure' = [sure EXCEPT ![s] = IF from = "person" THEN "high" ELSE c]
  /\ confirmedBy' = [confirmedBy EXCEPT ![s] = "none"] /\ UNCHANGED stood

\* the person states a value, which confirms it
PersonSets(s) ==
  /\ st' = [st EXCEPT ![s] = "confirmed"] /\ src' = [src EXCEPT ![s] = "person"]
  /\ quoted' = [quoted EXCEPT ![s] = FALSE] /\ sure' = [sure EXCEPT ![s] = "high"]
  /\ confirmedBy' = [confirmedBy EXCEPT ![s] = "person"] /\ stood' = [stood EXCEPT ![s] = TRUE]

\* the person confirms the reading as it stands
PersonConfirms(s) == st[s] \in {"unconfirmed", "confirmed"}
  /\ st' = [st EXCEPT ![s] = "confirmed"] /\ confirmedBy' = [confirmedBy EXCEPT ![s] = "person"]
  /\ stood' = [stood EXCEPT ![s] = TRUE] /\ UNCHANGED <<src, quoted, sure>>

\* an agent's confirm is refused; with the refusal switched off it lands (the bug config)
AgentConfirms(s) == ~AgentConfirmRefused /\ st[s] = "unconfirmed"
  /\ st' = [st EXCEPT ![s] = "confirmed"] /\ confirmedBy' = [confirmedBy EXCEPT ![s] = "agent"]
  /\ UNCHANGED <<src, quoted, sure, stood>>

\* the person clears the slot
PersonClears(s) ==
  /\ st' = [st EXCEPT ![s] = "empty"] /\ src' = [src EXCEPT ![s] = "none"]
  /\ quoted' = [quoted EXCEPT ![s] = FALSE] /\ sure' = [sure EXCEPT ![s] = "none"]
  /\ confirmedBy' = [confirmedBy EXCEPT ![s] = "none"] /\ stood' = [stood EXCEPT ![s] = FALSE]

Next == \E s \in Slots :
          \/ \E from \in {"inferred", "person"}, q \in BOOLEAN, c \in {"low", "mid", "high"} : Read(s, from, q, c)
          \/ PersonSets(s) \/ PersonConfirms(s) \/ AgentConfirms(s) \/ PersonClears(s)

Spec == Init /\ [][Next]_vars

\* Rules
ConfirmedByPerson == \A s \in Slots : st[s] = "confirmed" => confirmedBy[s] = "person"
PersonSayStands == \A s \in Slots : stood[s] => st[s] = "confirmed"
InferredQuotesWords == \A s \in Slots : src[s] = "inferred" => quoted[s]
KeptReadingSureEnough == \A s \in Slots : src[s] = "inferred" => sure[s] # "low"
====
