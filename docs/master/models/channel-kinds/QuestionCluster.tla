---- MODULE QuestionCluster ----
\* A question cluster: below -> frequent -> raised -> answered; answered -> frequent again if it crosses the line again.
\* Bug flags: RaiseAgain (raise ignores an open decision), AgentDecides, AnswerBeforePublish,
\* StaleAnswer (a reopened cluster is answered by the old article while its new decision is open: the bug TLC found first).
EXTENDS Naturals
CONSTANTS RaiseAgain, AgentDecides, AnswerBeforePublish, StaleAnswer, Line, MaxReq
VARIABLES st, count, openDecisions, decidedBy, article
vars == <<st, count, openDecisions, decidedBy, article>>
Init == st = "below" /\ count = 0 /\ openDecisions = 0 /\ decidedBy = "nobody" /\ article = "none"
Arrive == count < MaxReq /\ count' = count + 1
          /\ st' = (IF count + 1 >= Line /\ st \in {"below", "answered"} THEN "frequent" ELSE st)
          /\ UNCHANGED <<openDecisions, decidedBy, article>>
Window == count' = 0 /\ st' = (IF st = "frequent" THEN "below" ELSE st) /\ UNCHANGED <<openDecisions, decidedBy, article>>
Raise == (st = "frequent" \/ (RaiseAgain /\ st = "raised")) /\ openDecisions < 2
         /\ st' = "raised" /\ openDecisions' = openDecisions + 1
         /\ article' = (IF StaleAnswer THEN article ELSE "none")   \* the round's article: a reopened cluster needs a new or revised one
         /\ UNCHANGED <<count, decidedBy>>
Decide(who) == st = "raised" /\ openDecisions > 0 /\ (who = "person" \/ AgentDecides)
         /\ openDecisions' = openDecisions - 1 /\ decidedBy' = who /\ article' = "drafted"
         /\ UNCHANGED <<st, count>>
Publish == article = "drafted" /\ article' = "approved" /\ UNCHANGED <<st, count, openDecisions, decidedBy>>  \* person approves under publication policy
Answer == st = "raised" /\ (StaleAnswer \/ openDecisions = 0) /\ (article = "approved" \/ (AnswerBeforePublish /\ article = "drafted"))
         /\ st' = "answered" /\ count' = 0 /\ UNCHANGED <<openDecisions, decidedBy, article>>
Next == Arrive \/ Window \/ Raise \/ Decide("person") \/ Decide("agent") \/ Publish \/ Answer
Spec == Init /\ [][Next]_vars
OneOpenDecision == openDecisions <= 1
PersonDecides == decidedBy \in {"nobody", "person"}
AnsweredWithApprovedArticle == st = "answered" => article = "approved"
====
