---- MODULE Bug ----
\* The lifecycle of the `bug` node kind, written from its registered table
\* (packages/naive/src/engine/kinds/blocks.ts, generated from packages/naive/src/records/bug.schema.json).
\* Its table extends a shared lifecycle with events of its own, so it has its own module. The rules are the ones the
\* shared lifecycle models in record-types/ check (Acts.tla there), written out here.
\* who: person, system (code), draft (an `anyone` event that writes a draft), act (an `anyone` event that commits or
\* records something). Narrowed TRUE is the design: a program writes drafts (code, after a model step its check
\* passed) or a person does, and every other act is a person's. Narrowed FALSE is the code today: `by: anyone` lets an
\* agent fire those events itself.
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "file", from |-> "absent", to |-> "open", who |-> "act"],
    [e |-> "start", from |-> "open", to |-> "in-progress", who |-> "act"],
    [e |-> "resolve", from |-> "open", to |-> "fixed", who |-> "act"],
    [e |-> "resolve", from |-> "in-progress", to |-> "fixed", who |-> "act"],
    [e |-> "reopen", from |-> "fixed", to |-> "open", who |-> "act"],
    [e |-> "drop", from |-> "open", to |-> "wont-fix", who |-> "person"],
    [e |-> "drop", from |-> "in-progress", to |-> "wont-fix", who |-> "person"],
    [e |-> "mark-duplicate", from |-> "open", to |-> "duplicate", who |-> "act"],
    [e |-> "mark-duplicate", from |-> "in-progress", to |-> "duplicate", who |-> "act"]
  >>
Absorbing == {"duplicate", "wont-fix"}
VARIABLES status, by, held
vars == <<status, by, held>>
Actors == {"person", "agent", "system"}
\* The actors who may fire a row's event.
Who(r) == IF r.who = "draft" THEN (IF Narrowed THEN {"system", "person"} ELSE Actors)
          ELSE IF r.who = "act" THEN (IF Narrowed THEN {"person"} ELSE Actors)
          ELSE {r.who}
Allowed(r, a) == a \in Who(r)
Init == status = "absent" /\ by = "none" /\ held = 0
\* An actor who may fire a row's event moves the record.
Fire(i, a) == LET r == Rows[i] IN
  /\ status = r.from /\ Allowed(r, a)
  /\ status' = r.to /\ by' = a /\ UNCHANGED held
\* An actor who may not fire a person's or code's act is held: nothing moves until the right actor acts.
Hold(i, a) == LET r == Rows[i] IN
  /\ status = r.from /\ ~Allowed(r, a) /\ r.who # "system" /\ held < 2
  /\ held' = held + 1 /\ UNCHANGED <<status, by>>
Done == status \in Absorbing /\ UNCHANGED vars
Next == (\E i \in 1..Len(Rows), a \in Actors : Fire(i, a) \/ Hold(i, a)) \/ Done
Spec == Init /\ [][Next]_vars
States == {"absent"} \cup {Rows[i].to : i \in 1..Len(Rows)}
TypeOK == status \in States /\ by \in Actors \cup {"none"} /\ held \in 0..2
Into(s) == UNION {Who(Rows[i]) : i \in {j \in 1..Len(Rows) : Rows[j].to = s}}
\* A state only a person's event reaches was reached by a person.
PersonOnly == Into(status) = {"person"} => by = "person"
\* A state only code reaches was reached by code.
SystemOnly == Into(status) = {"system"} => by = "system"
\* A model never moves a record: what a model drafts reaches the record through code or a person.
AgentNeverMoves == by # "agent"
\* Nothing leaves an absorbing state.
AbsorbingStays == [][(status \in Absorbing) => (status' = status)]_vars
====
