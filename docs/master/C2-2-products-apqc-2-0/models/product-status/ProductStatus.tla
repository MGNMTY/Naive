---- MODULE ProductStatus ----
\* The lifecycle of the `product` and `product-capability` node kinds, written from their registered tables
\* (packages/naive/src/engine/kinds/blocks.ts, generated from packages/naive/src/records/product.schema.json and
\* packages/naive/src/records/product-capability.schema.json). The two tables differ in one word, the state a record
\* starts in, so one module holds both and First names the word.
\* who: person, or draft (a `code-or-person` event: Naive's own code or a person fires it).
\* Held TRUE is the code today (EE-610): only a person marks a record live or retired, and an agent's attempt is held.
\* Held FALSE is the code before EE-610, where any write set any status.
EXTENDS Naturals, Sequences
CONSTANTS Held, First
Rows == <<
    [e |-> "propose", from |-> "absent", to |-> First, who |-> "draft"],
    [e |-> "build", from |-> First, to |-> "building", who |-> "draft"],
    [e |-> "launch", from |-> "building", to |-> "live", who |-> "person"],
    [e |-> "retire", from |-> "live", to |-> "retired", who |-> "person"]
  >>
Absorbing == {"retired"}
VARIABLES status, by, held
vars == <<status, by, held>>
Actors == {"person", "agent", "system"}
\* The actors who may fire a row's event.
Who(r) == IF ~Held THEN Actors
          ELSE IF r.who = "draft" THEN {"system", "person"}
          ELSE {r.who}
Allowed(r, a) == a \in Who(r)
Init == status = "absent" /\ by = "none" /\ held = 0
\* An actor who may fire a row's event moves the record.
Fire(i, a) == LET r == Rows[i] IN
  /\ status = r.from /\ Allowed(r, a)
  /\ status' = r.to /\ by' = a /\ UNCHANGED held
\* An actor who may not fire a row's event is held: nothing moves until the right actor acts.
Hold(i, a) == LET r == Rows[i] IN
  /\ status = r.from /\ ~Allowed(r, a) /\ held < 2
  /\ held' = held + 1 /\ UNCHANGED <<status, by>>
Done == status \in Absorbing /\ UNCHANGED vars
Next == (\E i \in 1..Len(Rows), a \in Actors : Fire(i, a) \/ Hold(i, a)) \/ Done
Spec == Init /\ [][Next]_vars
States == {"absent"} \cup {Rows[i].to : i \in 1..Len(Rows)}
TypeOK == status \in States /\ by \in Actors \cup {"none"} /\ held \in 0..2
\* EE-610: a record that is live or retired was made so by a person.
LiveOrRetiredByPerson == status \in {"live", "retired"} => by = "person"
\* A model never moves a record: what a model drafts reaches the record through code or a person.
AgentNeverMoves == by # "agent"
\* The order: each step goes to the next state of the list, and none goes back or skips one.
Order == <<"absent", First, "building", "live", "retired">>
InOrder == [][\E i \in 1..4 : status = Order[i] /\ status' = Order[i + 1]]_status
\* Nothing leaves an absorbing state.
AbsorbingStays == [][(status \in Absorbing) => (status' = status)]_vars
====
