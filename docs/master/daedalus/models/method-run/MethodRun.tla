---------------------------- MODULE MethodRun ----------------------------
(*
  Statechart model for a build method run (docs/master/daedalus/build-method-program/README.md).

  Six ordered stages (EE-369): ground -> sketch -> agree -> build -> verify -> ship -> done,
  plus terminal cancelled.

  Four properties checked:
  - BuildRequiresPersonAgreement: entering build (or later) requires a person's agreement on the sketch.
  - DisputationRequiresSurvey: a scholastic disputation runs only after a standards survey leaves >= 2 positions (EE-393).
  - PinnedInstructionsImmutable: every step in a live run reads the instruction version pinned at start (EE-413).
  - IndependentVerifier: shipping requires a verifier distinct from the builder.
  - ResearchBeforeAgreement: a person is asked to agree only when how the sketch is best built has been researched,
    every broken practice has a designed fix, no experiment is open, and the research covers the sketch as it stands.
*)

EXTENDS Naturals

CONSTANTS
  AllowSkipAgree,
  AllowUncontestedDisputation,
  AllowMidRunDrift,
  AllowSelfVerify,
  AllowUnresearched,
  AllowOpenExperiment,
  AllowStaleResearch

VARIABLES
  stage,           \* "idle" | "ground" | "sketch" | "agree" | "build" | "verify" | "ship" | "done" | "cancelled"
  inForceVer,      \* current in-force work instruction version: 1 | 2
  pinnedVer,       \* version pinned when the run started: 0 (none) | 1 | 2
  stepReadVer,     \* version read by the most recent step: 0 | 1 | 2
  surveyPositions, \* surviving positions from a standards survey: 0 | 1 | 2
  methodUsed,      \* "none" | "survey" | "gap-hunt" | "disputation"
  agreedByPerson,  \* BOOLEAN
  research,        \* "none" | "broken" (no fix designed) | "experiment" (open) | "clean"
  covered,         \* BOOLEAN: the research was run on the sketch as it stands
  builder,         \* "none" | "agentA"
  verifier         \* "none" | "agentA" | "agentB"

vars == <<stage, inForceVer, pinnedVer, stepReadVer, surveyPositions, methodUsed, agreedByPerson, research, covered, builder, verifier>>

Stages == {"idle", "ground", "sketch", "agree", "build", "verify", "ship", "done", "cancelled"}
Methods == {"none", "survey", "gap-hunt", "disputation", "research"}

Init ==
  /\ stage = "idle"
  /\ inForceVer = 1
  /\ pinnedVer = 0
  /\ stepReadVer = 0
  /\ surveyPositions = 0
  /\ methodUsed = "none"
  /\ agreedByPerson = FALSE
  /\ research = "none"
  /\ covered = FALSE
  /\ builder = "none"
  /\ verifier = "none"

\* Start a run in ground and pin the in-force work instruction version.
Start ==
  /\ stage = "idle"
  /\ stage' = "ground"
  /\ pinnedVer' = inForceVer
  /\ stepReadVer' = inForceVer
  /\ UNCHANGED <<inForceVer, surveyPositions, methodUsed, agreedByPerson, builder, verifier, research, covered>>

\* A person puts a newer work instruction version in force while a run may be live.
UpgradeInstruction ==
  /\ inForceVer = 1
  /\ inForceVer' = 2
  /\ UNCHANGED <<stage, pinnedVer, stepReadVer, surveyPositions, methodUsed, agreedByPerson, builder, verifier, research, covered>>

\* Code routes a selection question to a standards survey; survey yields 1 or 2 surviving positions.
RunSurvey ==
  /\ stage = "ground"
  /\ surveyPositions = 0
  /\ \E pos \in {1, 2} :
       /\ surveyPositions' = pos
       /\ methodUsed' = "survey"
       /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<stage, inForceVer, pinnedVer, agreedByPerson, builder, verifier, research, covered>>

\* Code routes a missing-question to a gap hunt.
RunGapHunt ==
  /\ stage = "ground"
  /\ methodUsed = "none"
  /\ methodUsed' = "gap-hunt"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<stage, inForceVer, pinnedVer, surveyPositions, agreedByPerson, builder, verifier, research, covered>>

\* Code routes a contested question to a scholastic disputation.
\* Design requires surveyPositions >= 2; bug config AllowUncontestedDisputation skips that guard.
RunDisputation ==
  /\ stage = "ground"
  /\ methodUsed # "disputation"
  /\ (surveyPositions >= 2 \/ AllowUncontestedDisputation)
  /\ methodUsed' = "disputation"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<stage, inForceVer, pinnedVer, surveyPositions, agreedByPerson, builder, verifier, research, covered>>

\* Advance from ground to sketch once an inquiry method has run.
AdvanceSketch ==
  /\ stage = "ground"
  /\ methodUsed # "none"
  /\ stage' = "sketch"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<inForceVer, pinnedVer, surveyPositions, methodUsed, agreedByPerson, builder, verifier, research, covered>>

\* Research how it is best built and run our code against it. It may find a practice broken or only an experiment settles.
RunResearch ==
  /\ stage \in {"ground", "sketch"}
  /\ ~covered
  /\ \E r \in {"broken", "experiment", "clean"} : research' = r
  /\ covered' = TRUE
  /\ methodUsed' = IF methodUsed = "none" THEN "research" ELSE methodUsed
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<stage, inForceVer, pinnedVer, surveyPositions, agreedByPerson, builder, verifier>>

\* A broken practice gets a designed fix, proved by a test or model.
DesignFix ==
  /\ stage = "sketch" /\ research = "broken"
  /\ research' = "clean"
  /\ UNCHANGED <<stage, inForceVer, pinnedVer, stepReadVer, surveyPositions, methodUsed, agreedByPerson, covered, builder, verifier>>

\* The experiment runs before agreement and shows the practice kept or broken.
RunExperiment ==
  /\ stage = "sketch" /\ research = "experiment"
  /\ research' \in {"clean", "broken"}
  /\ UNCHANGED <<stage, inForceVer, pinnedVer, stepReadVer, surveyPositions, methodUsed, agreedByPerson, covered, builder, verifier>>

\* The sketch gains a concept after its research, so the research no longer covers it.
SketchChanges ==
  /\ stage = "sketch" /\ covered
  /\ covered' = FALSE
  /\ UNCHANGED <<stage, inForceVer, pinnedVer, stepReadVer, surveyPositions, methodUsed, agreedByPerson, research, builder, verifier>>

\* Request a person's agreement on the sketch.
RequestAgree ==
  /\ stage = "sketch"
  /\ (research # "none" \/ AllowUnresearched)
  /\ research # "broken"
  /\ (research # "experiment" \/ AllowOpenExperiment)
  /\ (covered \/ AllowStaleResearch \/ (AllowUnresearched /\ research = "none"))
  /\ stage' = "agree"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<inForceVer, pinnedVer, surveyPositions, methodUsed, agreedByPerson, builder, verifier, research, covered>>

\* A person agrees on the sketch, unlocking build.
PersonAgree ==
  /\ stage = "agree"
  /\ agreedByPerson' = TRUE
  /\ stage' = "build"
  /\ builder' = "agentA"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<inForceVer, pinnedVer, surveyPositions, methodUsed, verifier, research, covered>>

\* Bug path: an agent skips person agreement and enters build directly from sketch.
AgentSkipAgree ==
  /\ AllowSkipAgree
  /\ stage = "sketch"
  /\ stage' = "build"
  /\ builder' = "agentA"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<inForceVer, pinnedVer, surveyPositions, methodUsed, agreedByPerson, verifier, research, covered>>

\* Builder finishes build and hands off to verify.
AdvanceVerify ==
  /\ stage = "build"
  /\ stage' = "verify"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<inForceVer, pinnedVer, surveyPositions, methodUsed, agreedByPerson, builder, verifier, research, covered>>

\* Independent verifier (different actor from builder) approves, unlocking ship.
VerifierPass ==
  /\ stage = "verify"
  /\ \E v \in {"agentA", "agentB"} :
       /\ (v # builder \/ AllowSelfVerify)
       /\ verifier' = v
  /\ stage' = "ship"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<inForceVer, pinnedVer, surveyPositions, methodUsed, agreedByPerson, builder, research, covered>>

\* Merge queue lands the change on main.
Land ==
  /\ stage = "ship"
  /\ stage' = "done"
  /\ stepReadVer' = IF AllowMidRunDrift THEN inForceVer ELSE pinnedVer
  /\ UNCHANGED <<inForceVer, pinnedVer, surveyPositions, methodUsed, agreedByPerson, builder, verifier, research, covered>>

\* Cancel any live non-terminal run.
Cancel ==
  /\ stage \in {"ground", "sketch", "agree", "build", "verify", "ship"}
  /\ stage' = "cancelled"
  /\ UNCHANGED <<inForceVer, pinnedVer, stepReadVer, surveyPositions, methodUsed, agreedByPerson, builder, verifier, research, covered>>

Next ==
  \/ Start
  \/ UpgradeInstruction
  \/ RunSurvey
  \/ RunGapHunt
  \/ RunDisputation
  \/ AdvanceSketch
  \/ RunResearch
  \/ DesignFix
  \/ RunExperiment
  \/ SketchChanges
  \/ RequestAgree
  \/ PersonAgree
  \/ AgentSkipAgree
  \/ AdvanceVerify
  \/ VerifierPass
  \/ Land
  \/ Cancel
  \/ (stage \in {"done", "cancelled"} /\ UNCHANGED vars)

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ stage \in Stages
  /\ inForceVer \in {1, 2}
  /\ pinnedVer \in {0, 1, 2}
  /\ stepReadVer \in {0, 1, 2}
  /\ surveyPositions \in {0, 1, 2}
  /\ methodUsed \in Methods
  /\ agreedByPerson \in BOOLEAN
  /\ research \in {"none", "broken", "experiment", "clean"}
  /\ covered \in BOOLEAN
  /\ builder \in {"none", "agentA"}
  /\ verifier \in {"none", "agentA", "agentB"}

BuildRequiresPersonAgreement ==
  stage \in {"build", "verify", "ship", "done"} => agreedByPerson

DisputationRequiresSurvey ==
  methodUsed = "disputation" => surveyPositions >= 2

PinnedInstructionsImmutable ==
  pinnedVer # 0 => stepReadVer = pinnedVer

IndependentVerifier ==
  stage \in {"ship", "done"} => (verifier # "none" /\ verifier # builder)

ResearchBeforeAgreement ==
  stage \in {"agree", "build", "verify", "ship", "done"} => (research = "clean" /\ covered)

=============================================================================
