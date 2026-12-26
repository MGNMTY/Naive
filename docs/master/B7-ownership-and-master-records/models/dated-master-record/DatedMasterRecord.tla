---------------------------- MODULE DatedMasterRecord ----------------------------
(***************************************************************************)
(* A master record over application time: one current version, every        *)
(* earlier one still readable at the date it held.                          *)
(*                                                                          *)
(* A master record is a lasting fact kept as one current record, so it is   *)
(* the one class of record that gets edited. An edit must not destroy what  *)
(* the record said before: a founder revisiting the problem statement at a  *)
(* phase gate needs to see what it said when the last round of interviews   *)
(* was run. So a write does not overwrite. It closes the period the current *)
(* version held and opens a new one from the date of the write.            *)
(*                                                                         *)
(* Time here is application time, the time the fact itself holds, not the   *)
(* time a row was written. Postgres 18 enforces the invariant below with    *)
(* `primary key (business, id, during without overlaps)`; this model says   *)
(* what that constraint has to mean, and the three sabotage specs are the   *)
(* three ways an implementation gets it wrong.                             *)
(***************************************************************************)
EXTENDS Naturals, FiniteSets

CONSTANTS Dates,       \* the dates a fact can hold from, 1..N
          Texts,       \* what the record can say
          Overwrite,   \* sabotage: a write replaces the current version in place
          TwoOpen,     \* sabotage: a write opens a new period without closing the old
          Gap          \* sabotage: the new period starts the day after the old one closes

Inf == 1 + Cardinality(Dates)   \* the open end: a period that has not been closed

VARIABLES rows,        \* the versions: each [from |-> d, to |-> d or Inf, says |-> t]
          now,         \* the date the business is living in
          taken,       \* the record has been taken back
          confirmed    \* the dates a person looked at it and said it still holds

vars == <<rows, now, taken, confirmed>>

Row == [from : Dates, to : Dates \cup {Inf}, says : Texts]
Open(r) == r.to = Inf
Covers(r, d) == r.from <= d /\ d < r.to
Current == {r \in rows : Open(r)}

TypeOk ==
  /\ rows \subseteq Row
  /\ now \in Dates
  /\ taken \in BOOLEAN
  /\ confirmed \subseteq Dates

Init ==
  /\ rows = {}
  /\ now = 1
  /\ taken = FALSE
  /\ confirmed = {}

\* The first version of the record.
Start(t) ==
  /\ rows = {}
  /\ ~taken
  /\ rows' = {[from |-> now, to |-> Inf, says |-> t]}
  /\ UNCHANGED <<now, taken, confirmed>>

\* A later version supersedes the current one. The current period closes at today
\* and the new one opens from today, so no date is left uncovered and none is
\* covered twice.
Supersede(t) ==
  /\ Current # {}
  /\ ~taken
  /\ LET cur == CHOOSE r \in Current : TRUE
         closed == [cur EXCEPT !.to = now]
         startsAt == IF Gap THEN now + 1 ELSE now
         fresh == [from |-> startsAt, to |-> Inf, says |-> t]
     IN /\ cur.from < now                      \* two writes on one date are one version
        /\ startsAt \in Dates
        /\ IF Overwrite
             THEN rows' = (rows \ {cur}) \cup {[cur EXCEPT !.says = t]}
             ELSE IF TwoOpen
                    THEN rows' = rows \cup {fresh}
                    ELSE rows' = (rows \ {cur}) \cup {closed, fresh}
  /\ UNCHANGED <<now, taken, confirmed>>

\* A second write on the same date. A period is a day, so two writes on one day
\* cannot each have one: the day's last value is the day's value, and only today's
\* row changes. This is the common case, not an edge: a founder edits the problem
\* statement twice in an afternoon.
SameDay(t) ==
  /\ Current # {}
  /\ ~taken
  /\ LET cur == CHOOSE r \in Current : TRUE IN
     /\ cur.from = now
     /\ rows' = (rows \ {cur}) \cup {[cur EXCEPT !.says = t]}
  /\ UNCHANGED <<now, taken, confirmed>>

\* A phase gate: the founder looks and says it still holds. No new version.
Confirm ==
  /\ Current # {}
  /\ ~taken
  /\ confirmed' = confirmed \cup {now}
  /\ UNCHANGED <<rows, now, taken>>

\* The business moves on a day.
Tick ==
  /\ now + 1 \in Dates
  /\ now' = now + 1
  /\ UNCHANGED <<rows, taken, confirmed>>

\* Taking the record back closes the current period and opens no other.
TakeBack ==
  /\ Current # {}
  /\ ~taken
  /\ LET cur == CHOOSE r \in Current : TRUE IN
     /\ cur.from < now
     /\ rows' = (rows \ {cur}) \cup {[cur EXCEPT !.to = now]}
  /\ taken' = TRUE
  /\ UNCHANGED <<now, confirmed>>

Next ==
  \/ \E t \in Texts : Start(t)
  \/ \E t \in Texts : Supersede(t)
  \/ \E t \in Texts : SameDay(t)
  \/ Confirm
  \/ Tick
  \/ TakeBack
  \/ (rows # {} /\ UNCHANGED vars)   \* the business does nothing today

Spec == Init /\ [][Next]_vars

(***************************************************************************)
(* What must hold of a record over time.                                   *)
(***************************************************************************)

\* Postgres's `without overlaps`: one fact never holds two ways on one date.
NoOverlap ==
  \A r1, r2 \in rows : r1 # r2 => \A d \in Dates : ~(Covers(r1, d) /\ Covers(r2, d))

\* One current version, or none once the record is taken back.
OneCurrent ==
  /\ Cardinality(Current) <= 1
  /\ (taken => Current = {})

\* Every date the record spans is covered by exactly one version, so an as-of
\* read of any date inside its life finds what the record then said. A date is
\* inside its life when some version starts on or before it and some version's
\* period runs past it. After a take-back no period runs past today, so today is
\* outside its life and is not owed a version.
NoHoles ==
  \A d \in Dates :
    (\E r1 \in rows : r1.from <= d) /\ (\E r2 \in rows : d < r2.to)
      => Cardinality({r \in rows : Covers(r, d)}) = 1

\* A version a person confirmed is a version that was readable on that date.
ConfirmedWasReadable ==
  \A d \in confirmed : \E r \in rows : Covers(r, d) \/ r.to = d

Invariants == TypeOk /\ NoOverlap /\ OneCurrent /\ NoHoles /\ ConfirmedWasReadable

\* The past is never rewritten: what the record said on a date before today it
\* still says on that date after any act. This is what an overwrite destroys, and
\* the reason a write closes a period instead of replacing a value.
PastKept ==
  [][\A d \in Dates : d < now =>
       \A r \in rows : Covers(r, d) =>
         \E r2 \in rows' : Covers(r2, d) /\ r2.says = r.says]_vars

=============================================================================
