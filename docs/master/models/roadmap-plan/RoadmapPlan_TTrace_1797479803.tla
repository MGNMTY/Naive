---- MODULE RoadmapPlan_TTrace_1797479803 ----
EXTENDS Sequences, TLCExt, Toolbox, Naturals, TLC, RoadmapPlan

_expression ==
    LET RoadmapPlan_TEExpression == INSTANCE RoadmapPlan_TEExpression
    IN RoadmapPlan_TEExpression!expression
----

_trace ==
    LET RoadmapPlan_TETrace == INSTANCE RoadmapPlan_TETrace
    IN RoadmapPlan_TETrace!trace
----

_inv ==
    ~(
        TLCGet("level") = Len(_TETrace)
        /\
        work = ([w1 |-> "none"])
        /\
        changes = (2)
        /\
        builds = ([s |-> {}, a |-> {}, b |-> {}, c |-> {}])
        /\
        follows = ([s |-> {}, a |-> {}, b |-> {}, c |-> {}])
        /\
        cited = (TRUE)
        /\
        gate = ([s |-> "none", a |-> "none", b |-> "none", c |-> "none"])
        /\
        plan = ({"s", "c"})
        /\
        order = ({})
        /\
        accept = ([s |-> "none", a |-> "none", b |-> "none", c |-> "asked"])
    )
----

_init ==
    /\ order = _TETrace[1].order
    /\ changes = _TETrace[1].changes
    /\ builds = _TETrace[1].builds
    /\ work = _TETrace[1].work
    /\ cited = _TETrace[1].cited
    /\ gate = _TETrace[1].gate
    /\ plan = _TETrace[1].plan
    /\ follows = _TETrace[1].follows
    /\ accept = _TETrace[1].accept
----

_next ==
    /\ \E i,j \in DOMAIN _TETrace:
        /\ \/ /\ j = i + 1
              /\ i = TLCGet("level")
        /\ order  = _TETrace[i].order
        /\ order' = _TETrace[j].order
        /\ changes  = _TETrace[i].changes
        /\ changes' = _TETrace[j].changes
        /\ builds  = _TETrace[i].builds
        /\ builds' = _TETrace[j].builds
        /\ work  = _TETrace[i].work
        /\ work' = _TETrace[j].work
        /\ cited  = _TETrace[i].cited
        /\ cited' = _TETrace[j].cited
        /\ gate  = _TETrace[i].gate
        /\ gate' = _TETrace[j].gate
        /\ plan  = _TETrace[i].plan
        /\ plan' = _TETrace[j].plan
        /\ follows  = _TETrace[i].follows
        /\ follows' = _TETrace[j].follows
        /\ accept  = _TETrace[i].accept
        /\ accept' = _TETrace[j].accept

\* Uncomment the ASSUME below to write the states of the error trace
\* to the given file in Json format. Note that you can pass any tuple
\* to `JsonSerialize`. For example, a sub-sequence of _TETrace.
    \* ASSUME
    \*     LET J == INSTANCE Json
    \*         IN J!JsonSerialize("RoadmapPlan_TTrace_1797479803.json", _TETrace)

=============================================================================

 Note that you can extract this module `RoadmapPlan_TEExpression`
  to a dedicated file to reuse `expression` (the module in the 
  dedicated `RoadmapPlan_TEExpression.tla` file takes precedence 
  over the module `RoadmapPlan_TEExpression` below).

---- MODULE RoadmapPlan_TEExpression ----
EXTENDS Sequences, TLCExt, Toolbox, Naturals, TLC, RoadmapPlan

expression == 
    [
        \* To hide variables of the `RoadmapPlan` spec from the error trace,
        \* remove the variables below.  The trace will be written in the order
        \* of the fields of this record.
        order |-> order
        ,changes |-> changes
        ,builds |-> builds
        ,work |-> work
        ,cited |-> cited
        ,gate |-> gate
        ,plan |-> plan
        ,follows |-> follows
        ,accept |-> accept
        
        \* Put additional constant-, state-, and action-level expressions here:
        \* ,_stateNumber |-> _TEPosition
        \* ,_orderUnchanged |-> order = order'
        
        \* Format the `order` variable as Json value.
        \* ,_orderJson |->
        \*     LET J == INSTANCE Json
        \*     IN J!ToJson(order)
        
        \* Lastly, you may build expressions over arbitrary sets of states by
        \* leveraging the _TETrace operator.  For example, this is how to
        \* count the number of times a spec variable changed up to the current
        \* state in the trace.
        \* ,_orderModCount |->
        \*     LET F[s \in DOMAIN _TETrace] ==
        \*         IF s = 1 THEN 0
        \*         ELSE IF _TETrace[s].order # _TETrace[s-1].order
        \*             THEN 1 + F[s-1] ELSE F[s-1]
        \*     IN F[_TEPosition - 1]
    ]

=============================================================================



Parsing and semantic processing can take forever if the trace below is long.
 In this case, it is advised to uncomment the module below to deserialize the
 trace from a generated binary file.

\*
\*---- MODULE RoadmapPlan_TETrace ----
\*EXTENDS IOUtils, TLC, RoadmapPlan
\*
\*trace == IODeserialize("RoadmapPlan_TTrace_1797479803.bin", TRUE)
\*
\*=============================================================================
\*

---- MODULE RoadmapPlan_TETrace ----
EXTENDS TLC, RoadmapPlan

trace == 
    <<
    ([work |-> [w1 |-> "none"],changes |-> 0,builds |-> [s |-> {}, a |-> {}, b |-> {}, c |-> {}],follows |-> [s |-> {}, a |-> {}, b |-> {}, c |-> {}],cited |-> TRUE,gate |-> [s |-> "none", a |-> "none", b |-> "none", c |-> "none"],plan |-> {"s"},order |-> {},accept |-> [s |-> "none", a |-> "none", b |-> "none", c |-> "none"]]),
    ([work |-> [w1 |-> "none"],changes |-> 1,builds |-> [s |-> {}, a |-> {}, b |-> {}, c |-> {}],follows |-> [s |-> {}, a |-> {}, b |-> {}, c |-> {}],cited |-> TRUE,gate |-> [s |-> "none", a |-> "none", b |-> "none", c |-> "none"],plan |-> {"s", "c"},order |-> {},accept |-> [s |-> "none", a |-> "none", b |-> "none", c |-> "none"]]),
    ([work |-> [w1 |-> "none"],changes |-> 2,builds |-> [s |-> {}, a |-> {}, b |-> {}, c |-> {}],follows |-> [s |-> {}, a |-> {}, b |-> {}, c |-> {}],cited |-> TRUE,gate |-> [s |-> "none", a |-> "none", b |-> "none", c |-> "none"],plan |-> {"s", "c"},order |-> {},accept |-> [s |-> "none", a |-> "none", b |-> "none", c |-> "asked"]])
    >>
----


=============================================================================

---- CONFIG RoadmapPlan_TTrace_1797479803 ----
CONSTANTS
    Items = { "s" , "a" , "b" , "c" }
    Builds = { "w1" }
    Standing = "s"
    MaxChanges = 6
    Bugs = { "AcceptUnanswered" }

INVARIANT
    _inv

CHECK_DEADLOCK
    \* CHECK_DEADLOCK off because of PROPERTY or INVARIANT above.
    FALSE

INIT
    _init

NEXT
    _next

CONSTANT
    _TETrace <- _trace

ALIAS
    _expression
=============================================================================
\* Generated on Thu Dec 17 03:56:44 UTC 2026