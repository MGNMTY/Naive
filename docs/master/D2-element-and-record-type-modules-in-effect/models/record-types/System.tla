---- MODULE System ----
\* The shared system lifecycle of the schema-generated kind service-system.
\* Written from its transitions block, one row per move. who: person, system (code), draft (an `anyone` event that
\* Naive's own code or a person writes; an agent's try is held).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "draft", who |-> "draft"],
    [e |-> "agree", from |-> "draft", to |-> "planned", who |-> "person"],
    [e |-> "turn-down", from |-> "draft", to |-> "turned-down", who |-> "person"],
    [e |-> "revise", from |-> "turned-down", to |-> "draft", who |-> "draft"],
    [e |-> "revise", from |-> "planned", to |-> "draft", who |-> "draft"],
    [e |-> "start", from |-> "planned", to |-> "starting", who |-> "draft"],
    [e |-> "go-live", from |-> "starting", to |-> "live", who |-> "person"],
    [e |-> "hold", from |-> "starting", to |-> "held", who |-> "draft"],
    [e |-> "hold", from |-> "live", to |-> "held", who |-> "draft"],
    [e |-> "restart", from |-> "held", to |-> "starting", who |-> "draft"],
    [e |-> "retire", from |-> "planned", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "draft", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "turned-down", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "starting", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "live", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "held", to |-> "retired", who |-> "person"]
  >>
Absorbing == {"retired"}
VARIABLES status, by, held
INSTANCE Acts
\* Nothing goes live, for the first time or after a hold, without being started up and tried first.
TriedBeforeLive == [][(status' = "live" /\ status # "live") => status = "starting"]_vars
\* Nothing is started up that no person agreed to: a system starts only from a plan, and a plan comes only from a person.
AgreedBeforeStart == [][/\ (status' = "starting" /\ status # "starting") => status \in {"planned", "held"}
                        /\ (status' = "planned" /\ status # "planned") => by' = "person"]_vars
====
