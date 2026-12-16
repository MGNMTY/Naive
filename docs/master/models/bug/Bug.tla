---- MODULE Bug ----
\* The lifecycle of the `bug` node kind, written from its registered table
\* (packages/naive/src/engine/kinds/blocks.ts, generated from packages/naive/src/records/bug.schema.json).
\* One record, three kinds of actor. HoldAgents is the door's rule that an agent's try at a person's event is held as
\* a draft a person accepts (machine.ts `step`, the event's `agent` column). With HoldAgents FALSE the door lets the
\* agent's try through, which is the bug the rule prevents.
EXTENDS Naturals, Sequences
CONSTANTS HoldAgents
Actors == {"person", "agent", "system"}
States == {"absent", "open", "in-progress", "fixed", "wont-fix", "duplicate"}
Absorbing == {"wont-fix", "duplicate"}
Rows == <<
    [e |-> "file", from |-> "absent", to |-> "open", who |-> "anyone"],
    [e |-> "start", from |-> "open", to |-> "in-progress", who |-> "anyone"],
    [e |-> "resolve", from |-> "open", to |-> "fixed", who |-> "anyone"],
    [e |-> "resolve", from |-> "in-progress", to |-> "fixed", who |-> "anyone"],
    [e |-> "reopen", from |-> "fixed", to |-> "open", who |-> "anyone"],
    [e |-> "drop", from |-> "open", to |-> "wont-fix", who |-> "person"],
    [e |-> "drop", from |-> "in-progress", to |-> "wont-fix", who |-> "person"],
    [e |-> "mark-duplicate", from |-> "open", to |-> "duplicate", who |-> "anyone"],
    [e |-> "mark-duplicate", from |-> "in-progress", to |-> "duplicate", who |-> "anyone"]
  >>
May(r, a) == r.who = "anyone" \/ r.who = a \/ (~HoldAgents /\ a = "agent" /\ r.who = "person")
VARIABLES status, by, held
vars == <<status, by, held>>
Init == status = "absent" /\ by = "none" /\ held = 0
\* An actor fires a row's event from the current state, and the door admits it when the actor may fire it.
Fire(i, a) == LET r == Rows[i] IN
  /\ status = r.from /\ May(r, a)
  /\ status' = r.to /\ by' = a /\ UNCHANGED held
\* An agent tries a person's event. The door holds it as a draft and the status does not move.
Hold(i) == LET r == Rows[i] IN
  /\ HoldAgents /\ status = r.from /\ r.who = "person" /\ held < 2
  /\ held' = held + 1 /\ UNCHANGED <<status, by>>
Done == status \in Absorbing /\ UNCHANGED vars
Next == (\E i \in 1..Len(Rows), a \in Actors : Fire(i, a)) \/ (\E i \in 1..Len(Rows) : Hold(i)) \/ Done
Spec == Init /\ [][Next]_vars
TypeOK == status \in States /\ by \in Actors \cup {"none"} /\ held \in 0..2
\* A state that only a person's event reaches was reached by a person.
PersonOnly == status \in {"wont-fix"} => by = "person"
\* Nothing leaves an absorbing state.
AbsorbingStays == [][(status \in Absorbing) => (status' = status)]_vars
====
