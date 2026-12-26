---- MODULE Subject ----
\* Render a document for a subject. Proposed and not built: the shape is packages/naive/src/engine/document-selection.ts.
\*
\* One document kind written for someone outside the business, with one section that gathers a record type about a
\* party. Two parties, A and B, and two records, one about each to begin with. The catalog says how the section is
\* bound: to the document's subject, open to everyone with a reason, or not at all. The document's own record names
\* its subject, the one party it is for, and only a person of the business writes that. A reader asks for a render
\* and may name any party in the request.
\*
\* `about` is the party each record is about, and a record may be written again about the other party at any time.
\* `subject` is the party the document's record names. `asked` is the party the reader's request names. `picked` is
\* the records the store selected, and `seen` is the parties whose records the finished document shows.
CONSTANTS
  Lint,        \* the catalog refuses an outside section that is neither bound nor open to everyone with a reason
  FallBack,    \* a render with no subject reads every record
  FromRequest, \* the render takes the subject from the reader's request
  Atomic       \* selecting the records and reading them is one statement
VARIABLES binding, reason, about, subject, asked, pc, picked, seen
vars == <<binding, reason, about, subject, asked, pc, picked, seen>>

Parties == {"A", "B"}
Records == {"r1", "r2"}
None == "none"

Init ==
  /\ binding \in {"subject", "everyone", "unbound"}
  /\ reason \in BOOLEAN
  /\ about = [r \in Records |-> IF r = "r1" THEN "A" ELSE "B"]
  /\ subject = None /\ asked = None /\ pc = "idle" /\ picked = {} /\ seen = {}

\* A person of the business writes on the document's record which party it is for.
PersonNamesSubject == \E p \in Parties : pc = "idle" /\ subject' = p /\ UNCHANGED <<binding, reason, about, asked, pc, picked, seen>>

\* A record is written again and is now about the other party. It can happen at any moment.
RecordMoves == \E r \in Records, p \in Parties : about[r] # p /\ about' = [about EXCEPT ![r] = p]
  /\ UNCHANGED <<binding, reason, subject, asked, pc, picked, seen>>

\* A reader asks for the document. The request may name any party, or none.
ReaderAsks == \E p \in Parties \cup {None} : pc = "idle" /\ asked' = p /\ pc' = "asked"
  /\ UNCHANGED <<binding, reason, about, subject, picked, seen>>

\* The party the render selects by: the document's own record, or, in the sabotaged machine, the request.
who == IF FromRequest THEN asked ELSE subject

\* What the catalog's rule finds wrong with the section.
Unlawful == binding = "unbound" \/ (binding = "everyone" /\ ~reason)
Refused == (Lint /\ Unlawful) \/ (binding = "subject" /\ who = None /\ ~FallBack)

RenderRefuses == pc = "asked" /\ Refused /\ pc' = "refused" /\ UNCHANGED <<binding, reason, about, subject, asked, picked, seen>>

\* What the store selects.
Matching == IF binding = "subject" /\ who # None THEN {r \in Records : about[r] = who} ELSE Records

\* The store selects and reads in one statement, or selects first and reads after.
Select == pc = "asked" /\ ~Refused /\ picked' = Matching
  /\ seen' = (IF Atomic THEN {about[r] : r \in Matching} ELSE seen)
  /\ pc' = (IF Atomic THEN "done" ELSE "picked")
  /\ UNCHANGED <<binding, reason, about, subject, asked>>
ReadPicked == pc = "picked" /\ seen' = {about[r] : r \in picked} /\ pc' = "done"
  /\ UNCHANGED <<binding, reason, about, subject, asked, picked>>

\* The document was delivered or refused, and the next request starts clean.
Again == pc \in {"done", "refused"} /\ pc' = "idle" /\ asked' = None /\ picked' = {} /\ seen' = {}
  /\ UNCHANGED <<binding, reason, about, subject>>

Next == PersonNamesSubject \/ RecordMoves \/ ReaderAsks \/ RenderRefuses \/ Select \/ ReadPicked \/ Again
Spec == Init /\ [][Next]_vars

\* No record about party B appears in a document rendered for party A.
OnlyTheSubjectsRecords == (pc = "done" /\ binding = "subject") => seen \subseteq {subject}
\* A document with a bound section is never made without a subject.
NoSubjectNoDocument == (pc = "done" /\ binding = "subject") => subject # None
\* A section of an outside document that gathers a record type about a party is bound, or open to everyone.
OutsideSectionIsBound == pc = "done" => binding # "unbound"
\* Everyone may read a section only where a person wrote why.
EveryoneHasAReason == (pc = "done" /\ binding = "everyone") => reason
====
