--------------------------- MODULE ProcessAuthority ---------------------------
(* Models EE-407 (groundwork before ideas, pulled by a named first consumer)
   and EE-408 (program-owned processes decided by code, person-owned processes
   decided only by a person; an agent drafts and never decides). *)
EXTENDS Naturals

CONSTANTS
  RequireConsumerPull,
  RequireGroundworkBeforeIdea,
  ForbidAgentDecision

VARIABLES
  consumerNamed,
  groundwork,
  ideaStage,
  checkBy,
  decisionBy,
  step

vars == <<consumerNamed, groundwork, ideaStage, checkBy, decisionBy, step>>

TypeOK ==
  /\ consumerNamed \in BOOLEAN
  /\ groundwork \in {"none", "pulled", "ready"}
  /\ ideaStage \in {"none", "technical", "validated"}
  /\ checkBy \in {"none", "program", "agent"}
  /\ decisionBy \in {"none", "person", "agent"}
  /\ step \in 0..6

Init ==
  /\ consumerNamed = FALSE
  /\ groundwork = "none"
  /\ ideaStage = "none"
  /\ checkBy = "none"
  /\ decisionBy = "none"
  /\ step = 0

NameConsumer ==
  /\ step < 6
  /\ consumerNamed = FALSE
  /\ consumerNamed' = TRUE
  /\ UNCHANGED <<groundwork, ideaStage, checkBy, decisionBy>>
  /\ step' = step + 1

PullGroundwork ==
  /\ step < 6
  /\ groundwork = "none"
  /\ (RequireConsumerPull => consumerNamed = TRUE)
  /\ groundwork' = "pulled"
  /\ UNCHANGED <<consumerNamed, ideaStage, checkBy, decisionBy>>
  /\ step' = step + 1

ReadyGroundwork ==
  /\ step < 6
  /\ groundwork = "pulled"
  /\ groundwork' = "ready"
  /\ UNCHANGED <<consumerNamed, ideaStage, checkBy, decisionBy>>
  /\ step' = step + 1

StartIdeaTechnical ==
  /\ step < 6
  /\ ideaStage = "none"
  /\ (RequireGroundworkBeforeIdea => groundwork = "ready")
  /\ ideaStage' = "technical"
  /\ UNCHANGED <<consumerNamed, groundwork, checkBy, decisionBy>>
  /\ step' = step + 1

ProgramVerifies ==
  /\ step < 6
  /\ ideaStage = "technical"
  /\ checkBy = "none"
  /\ checkBy' = "program"
  /\ UNCHANGED <<consumerNamed, groundwork, ideaStage, decisionBy>>
  /\ step' = step + 1

PersonValidates ==
  /\ step < 6
  /\ ideaStage = "technical"
  /\ checkBy = "program"
  /\ decisionBy = "none"
  /\ decisionBy' = "person"
  /\ ideaStage' = "validated"
  /\ UNCHANGED <<consumerNamed, groundwork, checkBy>>
  /\ step' = step + 1

AgentSettlesDecision ==
  /\ step < 6
  /\ ~ForbidAgentDecision
  /\ ideaStage = "technical"
  /\ decisionBy = "none"
  /\ decisionBy' = "agent"
  /\ ideaStage' = "validated"
  /\ UNCHANGED <<consumerNamed, groundwork, checkBy>>
  /\ step' = step + 1

Stutter ==
  /\ step = 6
  /\ UNCHANGED vars

Next ==
  \/ NameConsumer
  \/ PullGroundwork
  \/ ReadyGroundwork
  \/ StartIdeaTechnical
  \/ ProgramVerifies
  \/ PersonValidates
  \/ AgentSettlesDecision
  \/ Stutter

Spec == Init /\ [][Next]_vars

GroundworkPulledByConsumer ==
  (groundwork /= "none") => consumerNamed

IdeaFollowsGroundwork ==
  (ideaStage /= "none") => (groundwork = "ready")

OnlyPersonSettlesHumanProcess ==
  decisionBy \in {"none", "person"}

ValidatedRequiresPersonAndProgram ==
  (ideaStage = "validated") => (decisionBy = "person" /\ checkBy = "program")

=============================================================================
