---- MODULE PassageLimit ----
\* When Naive may approve a filled passage by itself: only while it does nothing but repeat records that somebody who
\* signs for the business approved, and only while the business leaves the limit on.
\* `OwnWords` is a passage that holds words no record holds. `Hole` takes away one rule, so each is shown to matter.
EXTENDS Naturals
CONSTANTS OwnWords, Hole
VARIABLES rec, yes, built, comp, by, limit, asked, back, was
vars == <<rec, yes, built, comp, by, limit, asked, back, was>>
Records == {"a", "b"}
Max == 2
Who == {"nobody", "other", "signer"}
\* rec: the version of each record in force, 0 before anybody writes it. yes: who approved each version of each record.
\* built: the versions the passage was made from. limit: the business leaves the limit on, which is how it starts.
\* asked: what Naive last read of the limit. back: the versions a person took a yes back from.
\* was: what was true when Naive approved, for the invariants.
None == [r \in Records |-> 0]
Quiet == [on |-> TRUE, all |-> TRUE, now |-> TRUE]
Init == rec = None /\ yes = [r \in Records |-> [v \in 1..Max |-> "nobody"]] /\ built = None /\ comp = "empty"
        /\ by = "nobody" /\ limit = TRUE /\ asked = FALSE /\ back = None /\ was = Quiet

\* An agent's write that no gate holds is in force with nobody's yes, and so is one by a person who does not sign.
Written(r, who) == rec[r] < Max /\ rec' = [rec EXCEPT ![r] = @ + 1] /\ yes' = [yes EXCEPT ![r][rec[r] + 1] = who]
  /\ UNCHANGED <<built, comp, by, limit, asked, back, was>>
TurnedOff == limit /\ limit' = FALSE /\ UNCHANGED <<rec, yes, built, comp, by, asked, back, was>>
TurnedOn == ~limit /\ limit' = TRUE /\ UNCHANGED <<rec, yes, built, comp, by, asked, back, was>>
Filled == comp \in {"empty", "stale"} /\ (\A r \in Records : rec[r] > 0) /\ comp' = "waiting" /\ built' = rec /\ by' = "nobody"
  /\ UNCHANGED <<rec, yes, limit, asked, back, was>>
GoesStale == comp \in {"waiting", "held"} /\ built # rec /\ comp' = "stale" /\ by' = "nobody"
  /\ UNCHANGED <<rec, yes, built, limit, asked, back, was>>
PersonApproves == comp = "waiting" /\ comp' = "held" /\ by' = "person" /\ UNCHANGED <<rec, yes, built, limit, asked, back, was>>
TakenBack == comp = "held" /\ comp' = "waiting" /\ by' = "nobody" /\ back' = built /\ UNCHANGED <<rec, yes, built, limit, asked, was>>

ReadsLimit == Hole = "limit-read-before" /\ asked' = limit /\ UNCHANGED <<rec, yes, built, comp, by, limit, back, was>>
Approved(r, v) == yes[r][v] = "signer" \/ (Hole = "anybodys-yes" /\ yes[r][v] = "other")
Stands(r) == Approved(r, built[r]) \/ (Hole = "an-older-yes" /\ \E v \in 1..built[r] : Approved(r, v))
Repeats == (~OwnWords \/ Hole = "own-words")
  /\ (IF Hole = "one-record-is-enough" THEN \E r \in Records : Stands(r) ELSE \A r \in Records : Stands(r))
On == CASE Hole = "limit-read-before" -> asked [] Hole = "cannot-be-turned-off" -> TRUE [] OTHER -> limit
NaiveApproves == comp = "waiting" /\ On /\ Repeats /\ back # built /\ (built = rec \/ Hole = "a-moved-record")
  /\ comp' = "held" /\ by' = "naive"
  /\ was' = [on |-> limit, all |-> \A r \in Records : yes[r][built[r]] = "signer", now |-> built = rec]
  /\ UNCHANGED <<rec, yes, built, limit, asked, back>>

Next == (\E r \in Records, who \in Who : Written(r, who)) \/ TurnedOff \/ TurnedOn \/ Filled \/ GoesStale
  \/ PersonApproves \/ TakenBack \/ ReadsLimit \/ NaiveApproves
Spec == Init /\ [][Next]_vars

OnlyWhileItIsOn == was.on
EveryRecordWasApproved == was.all
AsTheRecordsStand == was.now
NoWordsOfItsOwn == by = "naive" => ~OwnWords
\* Turning the limit off stops the next yes and takes none back.
TurningOffKeepsAYes == [][(limit /\ ~limit') => (comp' = comp /\ by' = by)]_vars
====
