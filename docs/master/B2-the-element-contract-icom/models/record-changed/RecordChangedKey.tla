----------------------------- MODULE RecordChangedKey -----------------------------
(***************************************************************************)
(* Which change an answer or a run is about.                                *)
(*                                                                          *)
(* RecordChanged.tla has one record whose versions only rise, so there a    *)
(* version names a change. In the business a type holds many records, and a *)
(* version named by the hash of its value can come back: a record goes A,   *)
(* B, A. Here one element has read every record of one type, and each write *)
(* of a new version raises one item. An item is settled once, by a person's *)
(* answer at the gate or by one run, and it is found again by its key.      *)
(*                                                                          *)
(* Two mistakes, each a constant that turns one on: the key leaves out      *)
(* which record changed, or it leaves out which write made the version.     *)
(***************************************************************************)
EXTENDS Naturals

CONSTANTS Records,   \* the records of one type
          Values,    \* the values a record may hold; a version is named by its value
          MaxW,      \* how many writes there are, to keep the check finite
          NoId,      \* sabotage: the key does not name the record
          NoWrite    \* sabotage: the key does not name the write

VARIABLES holds,     \* the value each record holds now
          seq,       \* the place of the latest write on the timeline
          raised,    \* every item raised: the record, the value written and the place of the write
          settled    \* the items a person answered or a run was started for

vars == <<holds, seq, raised, settled>>

Items == [rec: Records, val: Values, at: 1..MaxW]

Key(i) == <<IF NoId THEN "any" ELSE i.rec, i.val, IF NoWrite THEN 0 ELSE i.at>>

\* What the gate and the run mechanism see as still open: no settled item has the same key.
Open == {i \in raised : \A s \in settled : Key(s) # Key(i)}

TypeOk ==
  /\ holds \in [Records -> Values]
  /\ seq \in 0..MaxW
  /\ raised \subseteq Items
  /\ settled \subseteq raised

Init ==
  /\ holds \in [Records -> Values]
  /\ seq = 0
  /\ raised = {}
  /\ settled = {}

\* A person writes a new value to a record. The element last read something older, so an item is raised.
Write(r, x) ==
  /\ seq < MaxW
  /\ x # holds[r]
  /\ holds' = [holds EXCEPT ![r] = x]
  /\ seq' = seq + 1
  /\ raised' = raised \cup {[rec |-> r, val |-> x, at |-> seq + 1]}
  /\ UNCHANGED settled

\* An open item gets its answer or its run. An item that is not open is not looked at again.
Settle(i) ==
  /\ i \in Open
  /\ settled' = settled \cup {i}
  /\ UNCHANGED <<holds, seq, raised>>

Next ==
  \/ \E r \in Records, x \in Values : Write(r, x)
  \/ \E i \in raised : Settle(i)
  \/ UNCHANGED vars

Spec == Init /\ [][Next]_vars

\* A raised item stays open until it is settled itself. No other change's answer or run settles it.
NoneSettledByAnother == Open = raised \ settled

=============================================================================
