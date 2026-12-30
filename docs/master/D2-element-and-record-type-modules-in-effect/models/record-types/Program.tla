---- MODULE Program ----
\* The shared program lifecycle of these schema-generated kinds: campaign, loyalty-program, organizational-change, project-step.
\* Written from their transitions blocks, one row per move. who: person, system (code), draft (an `anyone` event that
\* writes a draft), act (an `anyone` event that commits or records something).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "proposed", who |-> "draft"],
    [e |-> "activate", from |-> "proposed", to |-> "active", who |-> "person"],
    [e |-> "pause", from |-> "active", to |-> "on-hold", who |-> "act"],
    [e |-> "resume", from |-> "on-hold", to |-> "active", who |-> "person"],
    [e |-> "complete", from |-> "active", to |-> "completed", who |-> "act"],
    [e |-> "cancel", from |-> "proposed", to |-> "cancelled", who |-> "person"],
    [e |-> "cancel", from |-> "active", to |-> "cancelled", who |-> "person"],
    [e |-> "cancel", from |-> "on-hold", to |-> "cancelled", who |-> "person"]
  >>
Absorbing == {"cancelled", "completed"}
VARIABLES status, by, held
INSTANCE Acts
====
