---- MODULE ClosingReceiver ----
\* One message sent to an executable model that may be paused or closing when it arrives. A person may still resume it
\* or cancel the close, so only a deleted receiver refuses. The relay retries until its bound, then a person decides.
EXTENDS Naturals
CONSTANTS NOTNOW,  \* a paused or closing receiver answers "not now", which the relay treats as no acknowledgement
          BOUND    \* the relay stops retrying at its bound and the message goes stale
VARIABLES recv, msg, tries
vars == <<recv, msg, tries>>
Limit == 3
Init == recv = "active" /\ msg = "queued" /\ tries = 0
Pause == recv = "active" /\ recv' = "paused" /\ UNCHANGED <<msg, tries>>
Resume == recv = "paused" /\ recv' = "active" /\ UNCHANGED <<msg, tries>>
Close == recv \in {"active", "paused"} /\ recv' = "closing" /\ UNCHANGED <<msg, tries>>
CancelClose == recv = "closing" /\ recv' = "active" /\ UNCHANGED <<msg, tries>>
Delete == recv = "closing" /\ recv' = "deleted" /\ UNCHANGED <<msg, tries>>
Answer == IF recv = "active" THEN "acknowledged"
          ELSE IF recv = "deleted" \/ ~NOTNOW THEN "refused" ELSE "queued"
Send == /\ msg = "queued" /\ (BOUND => tries < Limit)
        /\ msg' = Answer /\ tries' = (IF tries < Limit THEN tries + 1 ELSE tries) /\ UNCHANGED recv
GiveUp == BOUND /\ msg = "queued" /\ tries = Limit /\ msg' = "stale" /\ UNCHANGED <<recv, tries>>
Next == Pause \/ Resume \/ Close \/ CancelClose \/ Delete \/ Send \/ GiveUp
Spec == Init /\ [][Next]_vars /\ WF_vars(Send) /\ WF_vars(GiveUp)
\* a message is refused for good only when its receiver is gone for good
RefusedMeansDeleted == msg = "refused" => recv = "deleted"
\* every message ends: acknowledged, refused, or stale and before a person
Ends == <>(msg \in {"acknowledged", "refused", "stale"})
====
