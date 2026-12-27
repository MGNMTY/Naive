---- MODULE ProductStatus ----
\* The lifecycle of the `product` and `product-capability` node kinds, written from their registered tables
\* (packages/naive/src/engine/kinds/blocks.ts, generated from packages/naive/src/records/product.schema.json and
\* packages/naive/src/records/product-capability.schema.json). The two tables differ in one word, the state a record
\* starts in, so one module holds both and First names the word.
\* who: person, or anyone (an agent, Naive's own code or a person).
\* Rule "EE-660" is the code today: an agent's change waits only when it marks a record live, marks it retired, or edits
\* it once it is live or retired. Rule "EE-610" is the code before EE-660, where every step of an agent waited.
\* Rule "none" is the code before EE-610, where any write set any status.
EXTENDS Naturals, Sequences
CONSTANTS Rule, First
Rows == <<
    [e |-> "propose", from |-> "absent", to |-> First, who |-> "anyone"],
    [e |-> "build", from |-> First, to |-> "building", who |-> "anyone"],
    [e |-> "launch", from |-> "building", to |-> "live", who |-> "person"],
    [e |-> "retire", from |-> "live", to |-> "retired", who |-> "person"]
  >>
Absorbing == {"retired"}
\* The states only a person puts a record in.
Approved == {"live", "retired"}
\* by: who moved the record last. words: who wrote or accepted what it says now. held: what waited for a person.
VARIABLES status, by, words, held
vars == <<status, by, words, held>>
Actors == {"person", "agent", "system"}
\* The actors who may fire a row's event.
Who(r) == CASE Rule = "none" -> Actors
            [] r.who = "person" -> {"person"}
            [] Rule = "EE-610" -> {"system", "person"}
            [] OTHER -> Actors
Allowed(r, a) == a \in Who(r)
\* An edit keeps the status. A person's always goes through.
EditAllowed(a) == \/ Rule = "none" \/ a = "person"
                  \/ status \notin Approved /\ ~(Rule = "EE-610" /\ a = "agent" /\ status = "building")
Init == status = "absent" /\ by = "none" /\ words = "none" /\ held = {}
\* An actor who may fire a row's event moves the record. A person who moves it accepts what it says.
Fire(i, a) == LET r == Rows[i] IN
  /\ status = r.from /\ Allowed(r, a)
  /\ status' = r.to /\ by' = a /\ words' = a /\ UNCHANGED held
\* An actor who may not fire a row's event is held: nothing moves until the right actor acts.
Hold(i, a) == LET r == Rows[i] IN
  /\ status = r.from /\ ~Allowed(r, a)
  /\ held' = held \cup {[e |-> r.e, at |-> status]} /\ UNCHANGED <<status, by, words>>
Edit(a) == status # "absent" /\ EditAllowed(a) /\ words' = a /\ UNCHANGED <<status, by, held>>
HoldEdit(a) == /\ status # "absent" /\ ~EditAllowed(a)
               /\ held' = held \cup {[e |-> "edit", at |-> status]} /\ UNCHANGED <<status, by, words>>
Next == \E a \in Actors : (\E i \in 1..Len(Rows) : Fire(i, a) \/ Hold(i, a)) \/ Edit(a) \/ HoldEdit(a)
Spec == Init /\ [][Next]_vars
States == {"absent"} \cup {Rows[i].to : i \in 1..Len(Rows)}
TypeOK == /\ status \in States /\ by \in Actors \cup {"none"} /\ words \in Actors \cup {"none"}
          /\ held \subseteq [e : {"propose", "build", "launch", "retire", "edit"}, at : States]
\* EE-610: a record that is live or retired was made so by a person.
LiveOrRetiredByPerson == status \in Approved => by = "person"
\* EE-660: what a live or retired record says was written or accepted by a person.
LiveWordsByPerson == status \in Approved => words = "person"
\* EE-660: nothing else waits. A draft, a move to building and an edit before a record is live are written at once.
DraftsNeverWait == \A h \in held : h.e \in {"launch", "retire"} \/ (h.e = "edit" /\ h.at \in Approved)
\* The order: each step goes to the next state of the list, and none goes back or skips one.
Order == <<"absent", First, "building", "live", "retired">>
InOrder == [][\E i \in 1..4 : status = Order[i] /\ status' = Order[i + 1]]_status
\* Nothing leaves an absorbing state.
AbsorbingStays == [][(status \in Absorbing) => (status' = status)]_vars
====
