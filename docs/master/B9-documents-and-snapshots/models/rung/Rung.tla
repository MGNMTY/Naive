---- MODULE Rung ----
\* Two rungs of one document at the kernel's door: a copy, and a page built on it. The copy is built from one record.
\* Each builds on what the one below says and pins its version. A change below is a cause on the graph and moves nothing,
\* so approving and publishing ask whether every pin still holds.
\*   MODE "design"      a rung is approved and published while its pins hold, under a decision for its own words
\*   MODE "nopin"       the page pins nothing of the copy, only that the copy is approved
\*   MODE "anywords"    any decision to publish the page will do, whichever words it was for
\*   MODE "unasked"     the pins are asked when a rung is drafted and never again
EXTENDS Naturals
CONSTANTS MODE, Max
VARIABLES record, copy, page, decided, did
vars == <<record, copy, page, decided, did>>
None == [s |-> "missing", words |-> 0, on |-> 0]
Init == record = 1 /\ copy = None /\ page = None /\ decided = {} /\ did = "none"

Done(x) == x.s \in {"approved", "published"}
CopyHolds == copy.on = record
PageHolds == Done(copy) /\ CopyHolds /\ (MODE = "nopin" \/ page.on = copy.words)
Asked(holds) == MODE = "unasked" \/ holds
\* The words of a new draft are ones nobody has read.
RecordChanges == record < Max /\ record' = record + 1 /\ did' = "record" /\ UNCHANGED <<copy, page, decided>>
DraftCopy == copy.words < Max /\ copy' = [s |-> "drafted", words |-> copy.words + 1, on |-> record] /\ did' = "draft" /\ UNCHANGED <<record, page, decided>>
ApproveCopy == copy.s = "drafted" /\ Asked(CopyHolds) /\ copy' = [copy EXCEPT !.s = "approved"] /\ did' = "approve copy" /\ UNCHANGED <<record, page, decided>>
DraftPage == page.words < Max /\ Done(copy) /\ CopyHolds /\ page' = [s |-> "drafted", words |-> page.words + 1, on |-> copy.words] /\ did' = "draft" /\ UNCHANGED <<record, copy, decided>>
ApprovePage == page.s = "drafted" /\ Asked(PageHolds) /\ page' = [page EXCEPT !.s = "approved"] /\ did' = "approve page" /\ UNCHANGED <<record, copy, decided>>
Decide == page.words > 0 /\ page.words \notin decided /\ decided' = decided \cup {page.words} /\ did' = "decide" /\ UNCHANGED <<record, copy, page>>
Publish == page.s = "approved" /\ Asked(PageHolds) /\ (IF MODE = "anywords" THEN decided # {} ELSE page.words \in decided)
  /\ page' = [page EXCEPT !.s = "published"] /\ did' = "publish" /\ UNCHANGED <<record, copy, decided>>
Next == RecordChanges \/ DraftCopy \/ ApproveCopy \/ DraftPage \/ ApprovePage \/ Decide \/ Publish \/ UNCHANGED vars

\* What a person approves or publishes was built on what stands below it at that moment.
BuiltOnWhatStands == /\ did = "approve copy" => copy.on = record
                     /\ did \in {"approve page", "publish"} => page.on = copy.words /\ Done(copy) /\ copy.on = record
\* A person decided to publish the words that went out.
WordsWereDecided == page.s = "published" => page.words \in decided
====
