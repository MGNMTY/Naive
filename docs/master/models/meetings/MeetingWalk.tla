---- MODULE MeetingWalk ----
\* C4 section 6.4: the meeting as built (kinds meeting and meeting-agenda-item, generated
\* from the transitions block of meeting.schema.json). One meeting record, two agenda
\* items, a person and an agent. Every write goes through the record door. An event
\* only a person may fire is held as a draft when an agent sends it, so the record does
\* not move. A closed meeting has an outcome and no pending item (the schema's allOf).
EXTENDS Naturals
CONSTANTS AgentMayMove,   \* TRUE: the code's sender is anyone, so an agent's write moves the record
          SchemaHolds,    \* FALSE: a closed meeting may keep or gain a pending item
          Items
VARIABLES mt, item, lastBy, drafts
vars == <<mt, item, lastBy, drafts>>
Who == {"person", "agent"}
MaxDrafts == 2

Init == mt = "absent" /\ item = [i \in Items |-> "absent"] /\ lastBy = "-" /\ drafts = 0

\* the door: a person's write moves the record; an agent's write moves it only when
\* the event is open to anyone, and is otherwise held as a draft a person accepts
Apply(w, mt2, item2) ==
  IF w = "person" \/ AgentMayMove
  THEN mt' = mt2 /\ item' = item2 /\ lastBy' = w /\ UNCHANGED drafts
  ELSE drafts < MaxDrafts /\ drafts' = drafts + 1 /\ UNCHANGED <<mt, item, lastBy>>

\* the schema refuses a closed meeting that holds a pending item, for anyone
SchemaOk(mt2, item2) == SchemaHolds => (mt2 = "closed" => \A i \in Items : item2[i] # "pending")

Live == mt \in {"planned", "open", "closed", "abandoned"}

Call(w)    == mt = "absent" /\ Apply(w, "planned", item)
Start(w)   == mt = "planned" /\ Apply(w, "open", item)
CloseIt(w) == mt = "open" /\ SchemaOk("closed", item) /\ Apply(w, "closed", item)
Abandon(w) == mt = "open" /\ Apply(w, "abandoned", item)

ItemMove(w, i, from, to) ==
  /\ Live /\ item[i] \in from
  /\ LET item2 == [item EXCEPT ![i] = to] IN SchemaOk(mt, item2) /\ Apply(w, mt, item2)
Add(w, i)     == ItemMove(w, i, {"absent"}, "pending")
Do(w, i)      == ItemMove(w, i, {"pending", "skipped", "handed-off"}, "done")
Skip(w, i)    == ItemMove(w, i, {"pending", "handed-off"}, "skipped")
HandOff(w, i) == ItemMove(w, i, {"pending", "skipped"}, "handed-off")
Revisit(w, i) == ItemMove(w, i, {"skipped", "handed-off"}, "pending")

\* a person accepts or rejects a held draft; either way it leaves the queue
Settle == drafts > 0 /\ drafts' = drafts - 1 /\ UNCHANGED <<mt, item, lastBy>>

Moves == \E w \in Who : Call(w) \/ Start(w) \/ CloseIt(w) \/ Abandon(w)
           \/ \E i \in Items : Add(w, i) \/ Do(w, i) \/ Skip(w, i) \/ HandOff(w, i) \/ Revisit(w, i)
Done == ~ENABLED (Moves \/ Settle) /\ UNCHANGED vars
Next == Moves \/ Settle \/ Done
Spec == Init /\ [][Next]_vars

\* every move of the meeting or of an item was a person's
OnlyPersonMovesTheMeeting == lastBy \in {"-", "person"}
\* a closed meeting leaves no item pending
ClosedLeavesNoPendingItem == mt = "closed" => \A i \in Items : item[i] # "pending"
====
