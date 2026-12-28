---- MODULE Component ----
\* One document component: a named passage that binds record fields, produced by one activity and referenced by any
\* number of documents. Two kinds. A filled component is made from the records by the projector and approved by a
\* person, or by Naive where a limit the business set covers it. A derived component is computed from what it reads
\* and is never filled or approved. Who may do each, and for which version, is ComponentWho.tla beside this one.
\*
\* `comp` is the component's own state. `fact` is the record it binds: none before anybody writes it, set once
\* written, moved once it is written again after the component was built. `by` is who approved what is held.
\* `limit` says whether the business lets Naive approve this component on its own.
\* `Pinned` is a computed component whose numbers are STORED as of the moment it was computed, which is what a
\* quarterly report is: the quarter's figures do not move when a later record is written (Torian, 2026-12-26).
CONSTANTS Derived, NaiveMay, Pinned
VARIABLES comp, fact, by
vars == <<comp, fact, by>>

Init == comp = (IF Derived THEN "derived" ELSE "empty") /\ fact = "none" /\ by = "nobody"

\* A record the component binds is written for the first time.
FactWritten == fact = "none" /\ fact' = "set" /\ UNCHANGED <<comp, by>>

\* The projector fills the passage from the records as they stand.
Fill == ~Derived /\ comp \in {"empty", "stale"} /\ fact = "set" /\ comp' = "waiting" /\ UNCHANGED <<fact, by>>

\* Approval. A person may always give it. Naive gives it, by an event of its own, only where a limit the business set
\* covers the passage. What is held says which of the two gave it.
PersonApproves == comp = "waiting" /\ comp' = "held" /\ by' = "person" /\ UNCHANGED fact
NaiveApproves == NaiveMay /\ comp = "waiting" /\ comp' = "held" /\ by' = "naive" /\ UNCHANGED fact

\* A person takes a yes back, theirs or Naive's, and the passage waits again.
PersonTakesBack == ~Derived /\ comp = "held" /\ comp' = "waiting" /\ by' = "nobody" /\ UNCHANGED fact

\* A derived component needs no filling and no approval: it stands as soon as what it reads has a value.
Derive == Derived /\ comp \in {"derived", "stale"} /\ fact = "set" /\ comp' = "held" /\ by' = "code" /\ UNCHANGED fact

\* A record it binds is written again. Nothing that was built on the old value still stands.
\* A pinned computation is not made stale by a later write, because it says what was true when it was computed.
FactMoves == fact = "set" /\ comp \in {"waiting", "held"} /\ ~(Pinned /\ comp = "held")
  /\ fact' = "moved" /\ comp' = "stale" /\ by' = "nobody"
FactMovesUnderPin == Pinned /\ comp = "held" /\ fact = "set" /\ fact' = "moved" /\ UNCHANGED <<comp, by>>
\* The moved value is what the component would be rebuilt from next.
FactSettles == fact = "moved" /\ fact' = "set" /\ UNCHANGED <<comp, by>>

Next == FactWritten \/ FactMovesUnderPin \/ Fill \/ PersonApproves \/ PersonTakesBack \/ NaiveApproves \/ Derive \/ FactMoves \/ FactSettles
Spec == Init /\ [][Next]_vars

\* A loose machine: Naive approves whatever it likes, whatever the business said.
NextLoose == FactWritten \/ FactMovesUnderPin \/ Fill \/ PersonApproves \/ PersonTakesBack \/ (comp = "waiting" /\ comp' = "held" /\ by' = "naive" /\ UNCHANGED fact) \/ Derive \/ FactMoves \/ FactSettles
SpecLoose == Init /\ [][NextLoose]_vars

\* A machine with no staleness: a record moving leaves what was built on it standing.
NextNoStale == FactWritten \/ FactMovesUnderPin \/ Fill \/ PersonApproves \/ PersonTakesBack \/ NaiveApproves \/ Derive \/ (fact = "set" /\ fact' = "moved" /\ UNCHANGED <<comp, by>>) \/ FactSettles
SpecNoStale == Init /\ [][NextNoStale]_vars

\* A machine that fills a component with nothing behind it.
NextFromNothing == FactWritten \/ FactMovesUnderPin \/ (~Derived /\ comp \in {"empty", "stale"} /\ comp' = "waiting" /\ UNCHANGED <<fact, by>>) \/ PersonApproves \/ PersonTakesBack \/ NaiveApproves \/ Derive \/ FactMoves \/ FactSettles
SpecFromNothing == Init /\ [][NextFromNothing]_vars

\* Nothing is held that nobody approved.
HeldWasApproved == comp = "held" => by # "nobody"
\* Naive approves only where the business let it.
NaiveOnlyWithinItsLimit == (comp = "held" /\ by = "naive") => NaiveMay
\* Nothing stands on a value that has moved under it, unless its numbers were pinned when it was computed.
NothingHeldOnAMovedFact == (comp = "held" /\ ~Pinned) => fact # "moved"
\* A pinned computation says who pinned it, so a reader can tell a stored figure from a live one.
PinnedSaysWhoComputedIt == (Pinned /\ comp = "held") => by = "code"
\* Nothing is held that no record stands behind.
HeldOnSomething == comp = "held" => fact # "none"
\* A derived component is never filled or approved by anyone but the code.
DerivedIsNotApproved == (Derived /\ comp = "held") => by = "code"
====
