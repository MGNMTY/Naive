---- MODULE Recommendation ----
\* One recommendation for one aspect of one system: questions asked, code scores candidates on the answers and the
\* vendor facts, code recommends, a person decides, and the decision is revisited when an answer or a fact changes.
\* RERANK = TRUE is the design: deciding requires a ranking built on the current answers and facts.
\* ASK_ON_SURPRISE = TRUE is the design: a choice other than the top option raises a missing-question need first.
\* AGENT_DECIDES = FALSE is the design: an agent's decide is held as a draft.
EXTENDS Naturals
CONSTANTS RERANK, ASK_ON_SURPRISE, AGENT_DECIDES, MaxChanges
VARIABLES st, inputs, rankedOn, picked, by, need, changes
vars == <<st, inputs, rankedOn, picked, by, need, changes>>

Init == st = "asked" /\ inputs = 0 /\ rankedOn = 99 /\ picked = "none" /\ by = "none" /\ need = FALSE /\ changes = 0

\* The person answers the last open question, so code can score.
Answer == st = "asked" /\ st' = "scored" /\ UNCHANGED <<inputs, rankedOn, picked, by, need, changes>>
\* Code ranks the candidates on the answers and facts as they stand.
Rank == st = "scored" /\ st' = "recommended" /\ rankedOn' = inputs /\ UNCHANGED <<inputs, picked, by, need, changes>>
\* An answer is revised or a vendor fact changes while the recommendation waits or after it is decided.
InputsChange == changes < MaxChanges /\ st \in {"recommended", "decided"} /\ inputs' = inputs + 1 /\ changes' = changes + 1
   /\ st' = (IF st = "decided" THEN "revisit" ELSE st) /\ UNCHANGED <<rankedOn, picked, by, need>>
\* Code reranks when the ranking is older than the inputs.
Rerank == st \in {"recommended", "revisit"} /\ rankedOn # inputs /\ st' = "recommended" /\ rankedOn' = inputs
   /\ UNCHANGED <<inputs, picked, by, need, changes>>
\* A person decides: the top option or another one.
CanDecide == st = "recommended" /\ (RERANK => rankedOn = inputs)
PersonPicksTop == CanDecide /\ st' = "decided" /\ picked' = "top" /\ by' = "person" /\ UNCHANGED <<inputs, rankedOn, need, changes>>
PersonPicksOther == CanDecide /\ picked' = "other" /\ by' = "person"
   /\ st' = (IF ASK_ON_SURPRISE THEN "asking why" ELSE "decided") /\ UNCHANGED <<need>>
   /\ UNCHANGED <<inputs, rankedOn, changes>>
\* The person says what decided it; that becomes a need for a missing question on this kind of decision.
SayWhy == st = "asking why" /\ st' = "decided" /\ need' = TRUE /\ UNCHANGED <<inputs, rankedOn, picked, by, changes>>
\* An agent tries to decide. In the design the door holds it as a draft, which changes nothing here.
AgentDecides == AGENT_DECIDES /\ st = "recommended" /\ st' = "decided" /\ picked' = "top" /\ by' = "agent"
   /\ UNCHANGED <<inputs, rankedOn, need, changes>>
Done == st = "decided" /\ changes = MaxChanges /\ UNCHANGED vars

Next == Answer \/ Rank \/ InputsChange \/ Rerank \/ PersonPicksTop \/ PersonPicksOther \/ SayWhy \/ AgentDecides \/ Done

\* Rule: every decision is a person's.
ByPerson == st = "decided" => by = "person"
\* Rule: a decision is made on the answers and facts as they stood when it was made.
DecidedOnCurrent == st = "decided" => rankedOn = inputs
\* Rule: a person who passed over the top option was asked what decided it.
SurpriseBecomesQuestion == (st = "decided" /\ picked = "other") => need
====
