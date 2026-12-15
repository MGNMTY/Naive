---- MODULE Snapshot ----
(* One bound passage of a snapshot (a presentation built from a key document).
   It keeps the record value it was copied from (base). A person with wording
   permission may reword it in the snapshot; the snapshot then asks whether to
   update the record. A yes writes the record only for someone with authority
   over it, and only if the record has not moved since the base (compare on
   write); otherwise it files a proposal to the owner. A reworded passage that
   is not the record's words is marked "edited". *)
EXTENDS Naturals
CONSTANTS Vals, StaffWording, CheckBase, CheckWordingPerm, CheckRecordAuth, MarkEdited
VARIABLES record, base, words, mark, asking, proposal, bad
vars == <<record, base, words, mark, asking, proposal, bad>>

People == {"founder", "staff"}
WordingPerm(p) == p = "founder" \/ StaffWording   \* staff may reword only if granted
RecordAuth(p)  == p = "founder"      \* only the founder sets the vision record
v0 == "a"

Init == /\ record = v0 /\ base = v0 /\ words = v0
        /\ mark = "bound" /\ asking = "none" /\ proposal = FALSE
        /\ bad = "none"

\* Design changes (template, layout, reorder, remove) never touch words: not modelled.

Reword(p, v) ==
  /\ asking = "none" /\ v # words
  /\ (IF CheckWordingPerm THEN WordingPerm(p) ELSE TRUE)
  /\ words' = v
  /\ asking' = p
  /\ mark' = IF MarkEdited THEN "edited" ELSE mark
  /\ bad' = IF ~WordingPerm(p) THEN "locked-reworded" ELSE bad
  /\ UNCHANGED <<record, base, proposal>>

AnswerYes ==
  /\ asking # "none"
  /\ LET p == asking IN
     IF (IF CheckRecordAuth THEN RecordAuth(p) ELSE TRUE)
        /\ (IF CheckBase THEN record = base ELSE TRUE)
     THEN /\ bad' = IF ~RecordAuth(p) THEN "unauthorized-write"
                    ELSE IF record # base THEN "lost-update" ELSE bad
          /\ record' = words /\ base' = words /\ mark' = "bound"
          /\ UNCHANGED proposal
     ELSE /\ proposal' = TRUE /\ UNCHANGED <<record, base, mark, bad>>
  /\ asking' = "none" /\ UNCHANGED words

AnswerNo == /\ asking # "none" /\ asking' = "none"
            /\ UNCHANGED <<record, base, words, mark, proposal, bad>>

\* Someone else writes the record through its own door.
RecordMoves(v) == /\ v # record /\ record' = v
                  /\ UNCHANGED <<base, words, mark, asking, proposal, bad>>

\* The owner decides a filed proposal (a person's decision).
Decide == /\ proposal /\ proposal' = FALSE
          /\ record' = words
          /\ UNCHANGED <<base, words, mark, asking, bad>>

Next == \/ \E p \in People, v \in Vals : Reword(p, v)
        \/ AnswerYes \/ AnswerNo \/ Decide
        \/ \E v \in Vals : RecordMoves(v)

Spec == Init /\ [][Next]_vars

NoLockedReword     == bad # "locked-reworded"
NoUnauthorizedWrite == bad # "unauthorized-write"
NoLostUpdate       == bad # "lost-update"
\* A passage whose words differ from what it was copied from is never shown as official.
EditedIsMarked     == words # base => mark = "edited"
====
