---- MODULE ComponentWho ----
\* Who may fill, approve, take back and compute one document component.
\* `Computed` picks the sort of passage. `Pinned` stores its figures. `Law` marks a passage a person has to approve.
\* `Hole` takes away one rule of the design, so that each rule is shown to matter. "none" is the design.
EXTENDS Naturals
CONSTANTS Computed, Pinned, Law, Hole
VARIABLES rec, comp, built, seen, limit, by, real, underLimit, back, filler, up, pending
vars == <<rec, comp, built, seen, limit, by, real, underLimit, back, filler, up, pending>>
\* rec: the version of the bound record that is in force, 0 before anybody writes it.
\* built: the version the passage was made from. seen: the version a person last read in the passage.
\* limit: a person has set a limit that covers this passage. underLimit: it covered it when Naive approved.
\* by: who the passage says approved it. real: who did. back: the version a person took back, 0 for none.
\* filler: who last made the passage. up: the projector is running. pending: it has been told of a write.
Max == 3
Init == rec = 0 /\ comp = "empty" /\ built = 0 /\ seen = 0 /\ limit = FALSE /\ by = "nobody" /\ real = "nobody"
        /\ underLimit = FALSE /\ back = 0 /\ filler = "nobody" /\ up = TRUE /\ pending = FALSE

RecordWritten == rec < Max /\ rec' = rec + 1 /\ pending' = up
  /\ UNCHANGED <<comp, built, seen, limit, by, real, underLimit, back, filler, up>>
LimitSet == ~limit /\ limit' = TRUE /\ UNCHANGED <<rec, comp, built, seen, by, real, underLimit, back, filler, up, pending>>
LimitWithdrawn == limit /\ limit' = FALSE /\ UNCHANGED <<rec, comp, built, seen, by, real, underLimit, back, filler, up, pending>>
ProjectorDies == up /\ up' = FALSE /\ pending' = FALSE /\ UNCHANGED <<rec, comp, built, seen, limit, by, real, underLimit, back, filler>>
ProjectorStarts == ~up /\ up' = TRUE /\ UNCHANGED <<rec, comp, built, seen, limit, by, real, underLimit, back, filler, pending>>

\* The projector notices by comparing the version the passage was made from, not by being told.
Moved == IF Hole = "told-not-compared" THEN pending ELSE built # rec
GoesStale == up /\ comp \in {"waiting", "held"} /\ Moved /\ ~(Pinned /\ comp = "held")
  /\ comp' = "stale" /\ by' = "nobody" /\ real' = "nobody" /\ underLimit' = FALSE /\ pending' = FALSE
  /\ UNCHANGED <<rec, built, seen, limit, back, filler, up>>

Make(who) == comp \in {"empty", "stale"} /\ rec > 0 /\ built' = rec /\ filler' = who
  /\ UNCHANGED <<rec, seen, limit, back, up, pending>>
Fill(who) == (~Computed) /\ Make(who) /\ comp' = "waiting" /\ by' = "nobody" /\ real' = "nobody" /\ underLimit' = FALSE
Compute(who) == (Computed \/ (Hole = "compute-anything" /\ comp = "stale")) /\ Make(who) /\ comp' = "held"
  /\ by' = "code" /\ real' = who /\ underLimit' = FALSE
ProjectorFills == up /\ Fill("projector")
ProjectorComputes == up /\ Compute("projector")
AgentFills == Hole = "open-to-anyone" /\ Fill("agent")
AgentComputes == Hole = "open-to-anyone" /\ Compute("agent")

PersonReads == comp = "waiting" /\ seen # built /\ seen' = built /\ UNCHANGED <<rec, comp, built, limit, by, real, underLimit, back, filler, up, pending>>
PersonApproves == comp = "waiting" /\ seen > 0 /\ (seen = built \/ Hole = "yes-to-any-version")
  /\ comp' = "held" /\ by' = "person" /\ real' = "person" /\ underLimit' = FALSE
  /\ UNCHANGED <<rec, built, seen, limit, back, filler, up, pending>>
Covered == limit /\ (~Law \/ Hole = "limit-over-law") /\ (back # built \/ Hole = "approves-again")
NaiveApproves == comp = "waiting" /\ Covered
  /\ comp' = "held" /\ by' = "naive" /\ real' = "naive" /\ underLimit' = limit
  /\ UNCHANGED <<rec, built, seen, limit, back, filler, up, pending>>
\* An agent says in its own message that the limit covers it, or whose name to write.
AgentApproves == Hole \in {"limit-in-the-message", "name-in-the-message"} /\ comp = "waiting"
  /\ comp' = "held" /\ real' = "agent" /\ by' = (IF Hole = "name-in-the-message" THEN "person" ELSE "naive")
  /\ underLimit' = limit /\ UNCHANGED <<rec, built, seen, limit, back, filler, up, pending>>
PersonTakesBack == comp = "held" /\ ~Computed /\ comp' = "waiting" /\ back' = built
  /\ by' = "nobody" /\ real' = "nobody" /\ underLimit' = FALSE /\ UNCHANGED <<rec, built, seen, limit, filler, up, pending>>

Next == RecordWritten \/ LimitSet \/ LimitWithdrawn \/ ProjectorDies \/ ProjectorStarts \/ GoesStale
  \/ ProjectorFills \/ ProjectorComputes \/ AgentFills \/ AgentComputes
  \/ PersonReads \/ PersonApproves \/ NaiveApproves \/ AgentApproves \/ PersonTakesBack
Spec == Init /\ [][Next]_vars /\ WF_vars(ProjectorStarts) /\ SF_vars(GoesStale)

OnlyCodeMakesIt == filler \in {"nobody", "projector"}
TheNameIsTrue == comp = "held" => (IF Computed THEN by = "code" /\ real = "projector" ELSE by = real)
NaiveHadALimit == (comp = "held" /\ by = "naive") => underLimit
TheLawKeepsAPerson == (Law /\ comp = "held") => real = "person"
ApprovedWhatWasRead == (comp = "held" /\ real = "person") => seen = built
AFilledPassageWasApproved == (~Computed /\ comp = "held") => real \in {"person", "naive"}
TakenBackStaysWithAPerson == (comp = "held" /\ back = built /\ back > 0) => real = "person"
MadeFromARecord == comp \in {"waiting", "held"} => built > 0
\* A passage that stands on a value that moved does not stay so, whatever dies.
AMoveIsNoticed == (comp = "held" /\ built # rec /\ ~Pinned) ~> (comp # "held" \/ built = rec)
====
