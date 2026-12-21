---- MODULE ViewState ----
\* Lifecycle of one architecture view (designed -> verified -> realized -> done, EE-405)
\* and configuration-item single-source discipline (EIA-649 / ISO/IEC/IEEE 15288).
EXTENDS Naturals, FiniteSets

CONSTANTS Sources,          \* candidate places that may claim to hold a configuration item
          RequireVerified,  \* realization requires a verified view first
          SingleSource      \* at most one place may be authoritative for an item

VARIABLES viewState,        \* "none" | "designed" | "verified" | "realized" | "done"
          bindingValid,     \* TRUE when every white-box aspect names a resolving binding
          authoritative     \* subset of Sources currently marked authoritative for the item

vars == <<viewState, bindingValid, authoritative>>

Init ==
  /\ viewState = "none"
  /\ bindingValid = FALSE
  /\ authoritative = {}

DesignView(s) ==
  /\ viewState = "none"
  /\ s \in Sources
  /\ viewState' = "designed"
  /\ bindingValid' = FALSE
  /\ authoritative' = {s}

BindWhiteBox ==
  /\ viewState = "designed"
  /\ bindingValid' = TRUE
  /\ UNCHANGED <<viewState, authoritative>>

VerifyView ==
  /\ viewState = "designed"
  /\ bindingValid = TRUE
  /\ viewState' = "verified"
  /\ UNCHANGED <<bindingValid, authoritative>>

RealizeView ==
  /\ (IF RequireVerified THEN viewState = "verified" ELSE viewState \in {"designed", "verified"})
  /\ viewState' = "realized"
  /\ UNCHANGED <<bindingValid, authoritative>>

CompleteView ==
  /\ viewState = "realized"
  /\ viewState' = "done"
  /\ UNCHANGED <<bindingValid, authoritative>>

ClaimSecondSource(s) ==
  /\ s \in Sources
  /\ s \notin authoritative
  /\ authoritative /= {}
  /\ (~SingleSource)
  /\ authoritative' = authoritative \cup {s}
  /\ UNCHANGED <<viewState, bindingValid>>

Next ==
  \/ (\E s \in Sources : DesignView(s))
  \/ BindWhiteBox
  \/ VerifyView
  \/ RealizeView
  \/ CompleteView
  \/ (\E s \in Sources : ClaimSecondSource(s))
  \/ (viewState = "done" /\ UNCHANGED vars)

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ viewState \in {"none", "designed", "verified", "realized", "done"}
  /\ bindingValid \in BOOLEAN
  /\ authoritative \subseteq Sources

RealizedImpliesBound ==
  viewState \in {"realized", "done"} => bindingValid = TRUE

AtMostOneSource ==
  Cardinality(authoritative) <= 1

Invariants ==
  /\ TypeOK
  /\ RealizedImpliesBound
  /\ AtMostOneSource
====
