# Builds strategy.json: the machine-readable re-derivation of C2.1 Strategy.
import json,sys
apqc=json.load(open(sys.argv[1])); pcf=json.load(open(sys.argv[2])); out=sys.argv[3]
D="(drafted, person confirms)"
# L4 names from pcf.json
names={}
def walk(n):
    if isinstance(n,dict):
        i=n.get('id'); nm=n.get('name')
        if isinstance(i,str) and (i.startswith('1.') ) and nm: names[i]=nm
        for v in n.values():
            if isinstance(v,(list,dict)): walk(v)
    elif isinstance(n,list):
        for x in n: walk(x)
walk(pcf)
def kids(i):
    d=i.count('.')+1
    return [k for k in names if k.startswith(i+'.') and k.count('.')+1==d+1] if i!='1.0' else [k for k in names if k.count('.')==1 and k!='1.0']
def nkey(k): return [int(x) for x in k.split('.')]

# ---- authored definitions and what each child adds -------------------------
defs={
 "1.0":("Strategy decides what the business is for, where it means to go and which bets it funds to get there. It owns the concept, the strategy, the initiatives and the business model, and hands them to every other function as controls.",
   {"1.1":"the concept: what the world, the customer and the business itself look like, the stakeholder profiles, and the vision",
    "1.2":"the strategy: mission, values, options, long-term strategy, objectives and the customer experience strategy",
    "1.3":"the initiatives that carry the strategy out, with their value, selection and measures",
    "1.4":"the business model that says how value is created, delivered and captured"}),
 "1.1":("Builds the picture the strategy stands on: the outside world, the customer's needs, the business's own capabilities and constraints, the stakeholder profiles and the vision. Owns the concept and vision master record.",
   {"1.1.1":"the outside: competitors, industry, market size and trends","1.1.2":"the customer: researched problem, needs and wants, and what the research concluded",
    "1.1.3":"the inside: constraints, strengths and weaknesses, financial health","1.1.4":"the vision, and the stakeholder profiles that say who must align with it",
    "1.1.5":"a decision on restructuring (merge, sell part, partner), with requests to the functions that carry a deal out"}),
 "1.2":("Turns the concept into choices: why the business exists, what it values, which options it takes, its long-term strategy and objectives, and how customers should experience it. Owns the business strategy master record.",
   {"1.2.1":"the mission and the values","1.2.2":"the strategic options, the value proposition and the opportunities and threats",
    "1.2.3":"the long-term strategy per area (partners, sustainability, exit, innovation, support, shared services, lean)","1.2.4":"a computed check that every function's goals and initiatives serve Strategy's objectives",
    "1.2.5":"a decision on organizational design, with a request to Human Capital for the team plan","1.2.6":"the organizational objectives (goals) with baselines",
    "1.2.7":"one strategy view per business unit, compiled from objectives and products","1.2.8":"the customer experience strategy, read against the customer stakeholder profile",
    "1.2.9":"a compiled strategy brief per audience, with requests to the functions that communicate it"}),
 "1.3":("Turns objectives into funded work: develops, values, selects, measures, launches, reviews and refines strategic initiatives. Owns the strategic initiatives master record.",
   {"1.3.1":"candidate initiatives tied to objectives","1.3.2":"each initiative's business and customer value","1.3.3":"the selected and prioritized initiatives",
    "1.3.4":"each initiative's measures and baselines","1.3.5":"requests to the performing functions to start each selected initiative",
    "1.3.6":"a computed review of execution against measures","1.3.7":"refined initiatives and plans"}),
 "1.4":("Says how the business creates, delivers and captures value, keeps that model current, and governs who may change it. Owns the business models master record.",
   {"1.4.1":"the business model, assembled, approved and adopted","1.4.2":"updates to the model from feedback","1.4.3":"decisions that govern changes to the model (a control on 1.4.1 and 1.4.2)"}),
}
# L3 authored definition + per-activity adds
l3={}
def P(i,definition,adds,trigger,end,primary,outputs,inputs,controls,mech,measures,done):
    l3[i]=dict(definition=definition,adds=adds,trigger=trigger,end_state=end,primary_output=primary,
               outputs=outputs,inputs=inputs,controls=controls,mechanisms=mech,measures=measures,done_conditions=done)
A="strategy agent (generate, judge)"; C="code (store, compute, compile)"; F="founder (decide, person store)"
P("1.1.1","Describes the world outside the business that can change its fate: who competes, what the industry is like, how big the market is and where it is moving.",
 {"1.1.1.1":"competitor entries","1.1.1.2":"evaluation on each competitor entry","1.1.1.3":"alternatives as competitor entries of kind alternative",
  "1.1.1.4":"economic trends in market-analysis","1.1.1.5":"political and regulatory factors in industry-anatomy","1.1.1.6":"environmental factors in industry-anatomy",
  "1.1.1.7":"social and cultural changes in market-analysis","1.1.1.8":"technology shifts in industry-anatomy","1.1.1.9":"demographics and market size (TAM, SAM, SOM) in market-analysis",
  "1.1.1.10":"intellectual property held by others in industry-anatomy"},
 "a new venture after intake, or the scheduled competitor review (today's competitor-review workflow is a run of this process)",
 "competitor list, industry-anatomy and market-analysis each accepted, with sources",
 "market-analysis",
 [("competitor","Stored"),("industry-anatomy","Stored"),("market-analysis","Stored")],
 [("validation-problem","own"),("stakeholder-profile","own"),("product","boundary"),("competitor-signals","computed")],
 ["publication-policy (sources must be public)","venture phase"],[A,C,F],
 ["share of market-analysis fields with a cited source","days since last competitor review"],
 [("every competitor entry has at least one source","code: schema decode plus source link check"),("TAM, SAM and SOM each have a method and a source","code: schema decode"),("the founder accepted the market-analysis","person: signed act")])
P("1.1.2","Finds out what customers need and want, by research planned in advance, and states the problem and what the research concluded.",
 {"1.1.2.1":"the validation plan, each pre-registration, interviews and feedback (today's run-experiment workflow is a run of this activity)","1.1.2.2":"captured needs and wants in validation-problem",
  "1.1.2.3":"the research synthesis and the computed product-market-fit signal"},
 "intake names a problem, or a pre-registered experiment is due","the problem accepted by the founder, and a research synthesis citing every interview it used",
 "validation-problem",
 [("validation-problem","Stored"),("validation-plan","Stored"),("pre-registration","Stored"),("validation-interview","Stored"),("validation-feedback","Stored"),("validation-pricing","Stored"),("validation-solution","Stored"),("research-synthesis","Stored"),("product-market-fit","Computed")],
 [("stakeholder-profile","own"),("product","boundary")],
 ["pre-registration before results are read","no personal data beyond what consent allows"],[A,C,F],
 ["interviews per accepted problem","share of claims in the synthesis traced to an interview"],
 [("each experiment's pre-registration predates its first result","code: timestamps on the timeline"),("every synthesis claim cites an interview or feedback entry","code: reference check"),("the founder accepted the problem","person: signed act")])
P("1.1.3","Describes the business as it is: how it is organized, how it runs, what its systems are, how healthy its money is, what it is good at, and what it must not do.",
 {"1.1.3.1":"organizational characteristics in constraints","1.1.3.2":"internal operations in constraints","1.1.3.3":"process baselines in constraints",
  "1.1.3.4":"systems and technology, read from IT's connections","1.1.3.5":"financial health, read from Finance's money summary","1.1.3.6":"core competencies, as strengths and weaknesses in swot"},
 "after intake, and when Finance or IT changes a record this process reads","constraints and the strengths and weaknesses accepted",
 "constraints",
 [("constraints","Stored"),("swot","Stored")],
 [("goal","function"),("budget","boundary"),("money-summary","boundary"),("connection","boundary"),("team-plan","boundary"),("product","boundary")],
 ["venture phase"],[A,C,F],["constraints with a stated reason","strengths and weaknesses each backed by a record"],
 [("each constraint has a reason and an owner who may lift it","code: schema decode"),("each strength or weakness cites a record","code: reference check"),("the founder accepted the constraints","person: signed act")])
P("1.1.4","States where the business means to be, and who must share that picture: it writes the vision and the stakeholder profile for each role.",
 {"1.1.4.1":"the vision","1.1.4.2":"the stakeholder profile per role (customer, investor, lender, employee, cofounder), and the compiled alignment map (C3)","1.1.4.3":"requests to Marketing and Sales and External Relationships to communicate the vision"},
 "intake, or a change to the telos","vision accepted, and a profile accepted for every role the founder named",
 "vision",
 [("vision","Stored"),("stakeholder-profile","Stored"),("alignment-map","Compiled"),("request: communicate vision","Request")],
 [("telos","venture"),("validation-problem","own"),("constraints","own"),("goal","function"),("founder","venture"),("stakeholder-list","computed")],
 ["venture phase","decision rights"],[A,C,F],["roles with an accepted profile","relationships with alignment known"],
 [("the founder accepted the vision","person: signed act"),("each named role has an accepted profile","code: count against the founder's answer (C3 coverage)")])
P("1.1.5","Looks for ways to change the shape of the business (merge, split, sell a part, partner) and decides whether to pursue one.",
 {"1.1.5.1":"candidate restructuring options","1.1.5.2":"due diligence on each, as evidence on the decision","1.1.5.3":"the deal analysis and the decision, with requests to Finance and External Relationships if a deal goes ahead"},
 "an offer arrives, or the review set by a goal falls due","a decision taken (pursue one option or none)",
 "decision: restructuring",
 [("decision: restructuring","Decision"),("request: carry out deal","Request")],
 [("goal","function"),("constraints","own"),("ownership","boundary"),("exit","function"),("money-summary","boundary"),("competitor","own")],
 ["founder agreement","decision rights"],[A,F],["days from offer to decision"],
 [("the decision is a person's signed act, or a rule settles it and it is not a one-way door","code: B6 decision check")])
P("1.2.1","States in a few sentences what the business does, for whom and why, and what it holds to and will not do.",
 {"1.2.1.1":"a draft description of the current business (no record: input to 1.2.1.2)","1.2.1.2":"the mission","1.2.1.3":"a request to Marketing and Sales to communicate it",
  "1.2.1.4":"the values, including what the business will not do (amendment)"},
 "the vision is accepted, or the founder opens the business strategy document","mission and values accepted by the founder",
 "mission",
 [("mission","Stored"),("values","Stored"),("request: communicate mission","Request")],
 [("telos","venture"),("vision","own"),("validation-problem","own"),("stakeholder-profile","own"),("constraints","own"),("product","boundary")],
 ["decision rights"],[A,F],["revisions per year","share of strategy records that cite the mission"],
 [("the founder accepted the mission","person: signed act"),("the founder accepted the values","person: signed act")])
P("1.2.2","Lists the ways the business could reach its mission, weighs each, and says why customers will choose it.",
 {"1.2.2.1":"options","1.2.2.2":"impact of each option, and the bets behind them","1.2.2.3":"B2B options","1.2.2.4":"B2C options","1.2.2.5":"partner and alliance options","1.2.2.6":"IP acquisition options",
  "1.2.2.7":"innovation options","1.2.2.8":"sustainability options","1.2.2.9":"global support options","1.2.2.10":"shared services options","1.2.2.11":"lean and continuous improvement options"},
 "the mission is accepted, or a bet review falls due","options weighed, the value proposition accepted, and opportunities and threats written",
 "value-proposition",
 [("value-proposition","Stored"),("swot","Stored"),("bet","Stored")],
 [("mission","own"),("validation-problem","own"),("stakeholder-profile","own"),("constraints","own"),("goal","function"),("market-analysis","own"),("industry-anatomy","own"),("competitor","own"),("money-summary","boundary"),("product","boundary"),("research-synthesis","own"),("validation-pricing","own"),("validation-solution","own")],
 ["venture phase"],[A,C,F],["options with an impact estimate","bets with a test"],
 [("each option has an impact estimate","code: schema decode"),("the founder accepted the value proposition","person: signed act")])
P("1.2.3","Sets the long-term strategy for each area the options touch: partners, sustainability, exit, innovation, support, shared services and lean.",
 {"1.2.3.1":"partner and alliance strategy","1.2.3.2":"sustainability strategy","1.2.3.3":"merger, acquisition and exit strategy (writes exit)","1.2.3.4":"innovation strategy",
  "1.2.3.5":"global support strategy","1.2.3.6":"shared services strategy","1.2.3.7":"lean and continuous improvement strategy"},
 "the value proposition is accepted","every area the chosen options touch has an accepted strategy; the strategic plan compiles",
 "long-term-strategy",
 [("long-term-strategy","Stored"),("exit","Stored"),("strategic-plan","Compiled")],
 [("value-proposition","own"),("bet","own"),("mission","own"),("goal","function"),("ownership","boundary")],
 ["founder agreement","decision rights"],[A,C,F],["areas with an accepted strategy"],
 [("each chosen option maps to an area strategy","code: reference check"),("the founder accepted each area strategy","person: signed act")])
P("1.2.4","Checks that every function's goals and initiatives serve Strategy's objectives, and asks the owner of each that does not to change it.",
 {},"a goal or initiative changes in any function","alignment computed; a request raised for every misaligned record",
 "cross-functional alignment",
 [("cross-functional alignment","Computed"),("request: realign","Request")],
 [("goal","function"),("strategic-initiative","function"),("long-term-strategy","own")],["decision rights"],[C,A],["misaligned records open"],
 [("every function's goals were read","code: count"),("every misaligned record has a request","code: reference check")])
P("1.2.5","Decides how the organization is structured (units, roles, how they relate) and asks Human Capital to carry it out.",
 {"1.2.5.1":"breadth and depth evaluation (evidence on the decision)","1.2.5.2":"role mapping and value analysis","1.2.5.3":"role activity diagrams for handovers between roles",
  "1.2.5.4":"redesign workshop notes as evidence","1.2.5.5":"relationships between units","1.2.5.6":"role analysis for key processes","1.2.5.7":"implications of alternatives","1.2.5.8":"a request to Human Capital to migrate"},
 "the long-term strategy changes, or the team plan no longer covers the goals","a decision on the design, and a request to Human Capital",
 "decision: organizational design",
 [("decision: organizational design","Decision"),("request: team plan","Request")],
 [("team-plan","boundary"),("validation-team","boundary"),("goal","function"),("long-term-strategy","own")],
 ["delegation","decision rights"],[A,F],["roles without an owner"],
 [("the decision is a person's signed act","code: B6 decision check"),("the request to Human Capital exists","code: request node exists")])
P("1.2.6","Sets the organization's objectives, each with a baseline, and watches performance against them.",
 {"1.2.6.1":"objectives as goals","1.2.6.2":"baseline metrics on each goal","1.2.6.3":"computed performance against each objective"},
 "the mission or long-term strategy is accepted, or a period ends","objectives accepted, each with a baseline",
 "goal",
 [("goal","Stored"),("objective-performance","Computed")],
 [("mission","own"),("long-term-strategy","own"),("telos","venture"),("money-summary","boundary"),("product-market-fit","computed")],
 ["exit criteria of the phase","venture phase"],[A,C,F],["objectives with a baseline","objectives on track"],
 [("each objective has a measure, a baseline and a date","code: schema decode"),("the founder accepted the objectives","person: signed act")])
P("1.2.7","Gives each business unit (product line) its own strategy, compiled from the objectives and its products. A business with one unit compiles one.",
 {"1.2.7.1":"analysis of each unit's strategy","1.2.7.2":"core competency per unit","1.2.7.3":"refinements as requests to the owners of the unit's records"},
 "objectives change, or a product line is added","one compiled view per unit",
 "business-unit strategy view",
 [("business-unit strategy view","Compiled"),("request: refine unit","Request")],
 [("goal","function"),("product","boundary"),("product-capability","boundary"),("stakeholder-profile","own"),("money-summary","boundary")],
 [],[C,A],["units with a view"],[("every product line has a view","code: count")])
P("1.2.8","Says how customers should experience the business from first contact to support, read against the customer stakeholder profile, and lays out a roadmap.",
 {"1.2.8.1":"assessment of today's experience (reads bugs and brand)","1.2.8.2":"the designed experience","1.2.8.3":"the support structure","1.2.8.4":"the roadmap, which 1.3.1 turns into initiatives"},
 "the customer profile is accepted, or bugs cross a line","customer experience strategy accepted",
 "customer-experience-strategy",
 [("customer-experience-strategy","Stored")],
 [("stakeholder-profile","own"),("validation-problem","own"),("validation-interview","own"),("validation-feedback","own"),("product","boundary"),("product-capability","boundary"),("bug","boundary"),("marketing-brand","boundary")],
 [],[A,F],["roadmap items with an initiative"],[("the founder accepted the strategy","person: signed act")])
P("1.2.9","Shapes the strategy for each audience (team, customers, suppliers, investors) and asks the functions that speak to them to send it.",
 {},"the strategy changes, or a stakeholder update falls due","a brief compiled per audience; a request to each communicating function",
 "strategy brief",
 [("strategy brief","Compiled"),("request: communicate","Request")],
 [("mission","own"),("values","own"),("vision","own"),("goal","function"),("long-term-strategy","own"),("marketing-message","boundary")],
 ["publication policy"],[C,A],["audiences with a current brief"],
 [("every brief passes the publication policy","code: publication gate")])
P("1.3.1","Proposes initiatives that would meet the objectives, each tied to a goal and to business or customer value.",
 {"1.3.1.1":"strategic priorities (an order on goals)","1.3.1.2":"initiatives","1.3.1.3":"stakeholder review as evidence"},
 "objectives accepted, or the CX roadmap changes","candidate initiatives, each tied to a goal",
 "strategic-initiative",
 [("strategic-initiative","Stored")],
 [("goal","function"),("customer-experience-strategy","function"),("long-term-strategy","function"),("money-summary","boundary"),("validation-plan","function")],
 [],[A,F],["goals with at least one initiative"],[("each initiative names a goal","code: reference check")])
P("1.3.2","Scores each candidate initiative's value to the business and to customers.",
 {"1.3.2.1":"business value on each initiative","1.3.2.2":"customer value on each initiative"},
 "a candidate initiative is added","every candidate scored",
 "strategic-initiative",[("strategic-initiative","Stored")],
 [("stakeholder-profile","function"),("money-summary","boundary"),("budget","boundary"),("validation-pricing","function")],
 [],[A,C],["candidates scored"],[("each candidate has both scores with a method","code: schema decode")])
P("1.3.3","Chooses and orders the initiatives the business will fund, within its constraints and budget.",
 {"1.3.3.1":"priority and selection on each initiative","1.3.3.2":"requests to the performing functions and stakeholders to tell them"},
 "candidates scored, or the budget changes","a selected, ordered set accepted by the founder",
 "strategic-initiative",[("strategic-initiative","Stored"),("request: inform","Request")],
 [("constraints","function"),("money-summary","boundary"),("team-plan","boundary")],["decision rights"],[A,F],["selected within budget"],
 [("the selection fits the budget","code: sum against budget"),("the founder accepted the selection","person: signed act")])
P("1.3.4","Gives each selected initiative measures of value, with baselines, so its effect can be checked.",
 {"1.3.4.1":"value drivers on each initiative","1.3.4.2":"baselines","1.3.4.3":"computed performance against baselines"},
 "an initiative is selected","every selected initiative has measures and baselines",
 "strategic-initiative",[("strategic-initiative","Stored"),("initiative-performance","Computed")],
 [("goal","function"),("money-summary","boundary"),("product-market-fit","function")],["exit criteria of the phase"],[A,C],["initiatives with baselines"],
 [("each selected initiative has a measure and a baseline","code: schema decode")])
P("1.3.5","Starts each selected initiative by asking the function that performs it to take it on; the work itself belongs to that function.",
 {},"an initiative is selected and measured","a request raised and accepted for each selected initiative",
 "request: start initiative",[("request: start initiative","Request")],
 [("strategic-initiative","own")],[],[C],["days from selection to start"],[("every selected initiative has an accepted request","code: request node state")])
P("1.3.6","Reviews how each initiative is doing against its measures and says what to change.",
 {},"a review date on an initiative, or a measure crosses a line","a computed review per initiative; a decision to keep, change or stop",
 "execution review",[("execution review","Computed"),("decision: keep, change or stop","Decision")],
 [("strategic-initiative","own"),("initiative-performance","own"),("bet","function")],[],[C,A,F],["initiatives reviewed on time"],
 [("each active initiative was reviewed in the period","code: count"),("each change or stop is a person's decision","code: B6 decision check")])
P("1.3.7","Changes initiatives and their plans as the review decides.",
 {},"a review decides change","the initiative updated and accepted",
 "strategic-initiative",[("strategic-initiative","Stored")],
 [("strategic-initiative","own"),("bet","function")],[],[A,F],["days from decision to refinement"],[("the founder accepted the refinement","person: signed act")])
P("1.4.1","Assembles the business model (customers, value, channels, revenue, costs, partners), gets it approved and adopts it.",
 {"1.4.1.1":"business model information","1.4.1.2":"approval (a person act)","1.4.1.3":"links to the models other functions keep (Finance's plan, Products' portfolio)","1.4.1.4":"adoption: the model becomes current"},
 "the value proposition is accepted","a business model accepted and current",
 "business-model",[("business-model","Stored")],
 [("value-proposition","function"),("stakeholder-profile","function"),("constraints","function"),("product","boundary"),("budget","boundary"),("money-summary","boundary"),("competitor","function"),("validation-pricing","function"),("validation-solution","function")],
 ["business model governance"],[A,F],["days since the model was checked against results"],
 [("each block of the model cites a record","code: reference check"),("the founder approved it","person: signed act")])
P("1.4.2","Keeps the business model current: takes in feedback, ranks it and updates the model.",
 {"1.4.2.1":"maintenance parameters (when to review)","1.4.2.2":"feedback parameters","1.4.2.3":"ranked feedback","1.4.2.4":"the updated model"},
 "feedback arrives, or the review set by the parameters falls due","the model updated, or the feedback declined with a reason",
 "business-model",[("business-model","Stored")],
 [("business-model","own"),("validation-feedback","function"),("money-summary","boundary")],["business model governance"],[A,F],["feedback items open"],
 [("each feedback item is applied or declined with a reason","code: schema decode")])
P("1.4.3","Decides who may change the business model, how changes are approved and how often it is reviewed. These decisions are a control on 1.4.1 and 1.4.2.",
 {},"a business model is first adopted, or decision rights change","governance decisions taken",
 "decision: business model governance",[("decision: business model governance","Decision")],
 [],["decision rights","delegation"],[F],["changes made outside governance (should be 0)"],
 [("each governance rule is a person's decision","code: B6 decision check")])
for k in l3:
    for c in kids(k):
        if c not in l3[k]["adds"]: raise SystemExit("missing adds for "+c)

# ---- record types --------------------------------------------------------
RT={}
def R(t,kind,func,data,schema=True,owner=None,producers=None,note=""):
    RT[t]=dict(kind=kind,function=func,data=data,schema=schema,owner_declared=owner,external_producers=producers,note=note)
for t,d in [("competitor","transactional"),("industry-anatomy","master"),("market-analysis","master"),("validation-problem","master"),("validation-plan","master"),
            ("pre-registration","transactional"),("validation-interview","transactional"),("validation-feedback","transactional"),("validation-pricing","master"),
            ("validation-solution","master"),("research-synthesis","master"),("constraints","master"),("vision","master"),("mission","master"),("values","master"),
            ("value-proposition","master"),("swot","master"),("bet","transactional"),("goal","master"),("strategic-initiative","transactional"),("business-model","master"),("exit","master")]:
    R(t,"Stored","strategy",d)
R("stakeholder-profile","Stored","strategy","master",schema=False,note="decided in C3 (verified 04:32Z); schema not built")
R("customer-experience-strategy","Stored","strategy","master",schema=False)
R("long-term-strategy","Stored","strategy","master",schema=False)
for t in ["product-market-fit","cross-functional alignment","objective-performance","initiative-performance","execution review","competitor-signals","stakeholder-list","money-summary"]:
    R(t,"Computed","finance" if t=="money-summary" else "strategy","derived",schema=t in("competitor-signals","money-summary"))
for t in ["alignment-map","strategic-plan","business-unit strategy view","strategy brief"]:
    R(t,"Compiled","strategy","derived",schema=False)
ext={"product":("products","Products (2.0)",9),"product-capability":("products","Products (2.0)",0),"marketing-brand":("marketing-and-sales","Marketing and Sales (3.0)",2),
     "marketing-message":("marketing-and-sales","Marketing and Sales (3.0)",6),"budget":("finance","Finance (9.0)",10),"ownership":("finance","Finance (9.0)",1),
     "team-plan":("human-capital","Human Capital (7.0)",0),"validation-team":("human-capital","Human Capital (7.0)",0),"bug":("customer-service","Customer Service (6.0)",3),
     "connection":("it","IT (8.0)",4),"telos":("venture","venture (0), by T8 over intake and 1.1.4.1",0),"founder":("venture","venture (0)",2)}
for t,(f,o,n) in ext.items(): R(t,"Stored",f,"master",owner=o,producers=n)
RT["money-summary"].update(owner_declared="Finance (9.0), computed",external_producers=10,function="finance")
RT["stakeholder-list"]["note"]="derived at the venture, compiled by 1.1.4.2 (decided earlier)"
RT["competitor-signals"]["note"]="the schema says it is rendered by the signal projection, so it is derived, not read (B4)"

# ---- writes (who writes each Stored strategy type, at activity or task level) ----
W=[("competitor","1.1.1.1"),("competitor","1.1.1.2"),("competitor","1.1.1.3"),("industry-anatomy","1.1.1.5"),("industry-anatomy","1.1.1.6"),("industry-anatomy","1.1.1.8"),("industry-anatomy","1.1.1.10"),
   ("market-analysis","1.1.1.4"),("market-analysis","1.1.1.7"),("market-analysis","1.1.1.9"),
   ("validation-plan","1.1.2.1"),("pre-registration","1.1.2.1"),("validation-interview","1.1.2.1"),("validation-feedback","1.1.2.1"),("validation-pricing","1.1.2.1"),("validation-solution","1.1.2.1"),
   ("validation-problem","1.1.2.2"),("research-synthesis","1.1.2.3"),
   ("constraints","1.1.3.1"),("constraints","1.1.3.2"),("constraints","1.1.3.3"),("swot","1.1.3.6"),
   ("vision","1.1.4.1"),("stakeholder-profile","1.1.4.2"),
   ("mission","1.2.1.2"),("values","1.2.1.4"),("value-proposition","1.2.2.1"),("bet","1.2.2.2"),("swot","1.2.2.2"),
   ("long-term-strategy","1.2.3.1"),("long-term-strategy","1.2.3.2"),("long-term-strategy","1.2.3.4"),("long-term-strategy","1.2.3.5"),("long-term-strategy","1.2.3.6"),("long-term-strategy","1.2.3.7"),("exit","1.2.3.3"),
   ("goal","1.2.6.1"),("goal","1.2.6.2"),("customer-experience-strategy","1.2.8.2"),("customer-experience-strategy","1.2.8.3"),("customer-experience-strategy","1.2.8.4"),
   ("strategic-initiative","1.3.1.2"),("strategic-initiative","1.3.2.1"),("strategic-initiative","1.3.2.2"),("strategic-initiative","1.3.3.1"),("strategic-initiative","1.3.4.1"),("strategic-initiative","1.3.4.2"),("strategic-initiative","1.3.7"),
   ("business-model","1.4.1.1"),("business-model","1.4.1.4"),("business-model","1.4.2.4")]
# computed and compiled: who computes
CW={"product-market-fit":"1.1.2.3","cross-functional alignment":"1.2.4","objective-performance":"1.2.6.3","initiative-performance":"1.3.4.3","execution review":"1.3.6",
    "competitor-signals":"1.1.1.2","stakeholder-list":"0","money-summary":"Finance (9.0), 9.1.x per C2.9","alignment-map":"1.1.4.2","strategic-plan":"1.0","business-unit strategy view":"1.2.7","strategy brief":"1.2.9"}
OWN={"competitor":"1.1","industry-anatomy":"1.1","market-analysis":"1.1","validation-plan":"1.1","pre-registration":"1.1","validation-interview":"1.1","validation-feedback":"1.1",
     "validation-pricing":"1.1","validation-solution":"1.1","validation-problem":"1.1","research-synthesis":"1.1","constraints":"1.1","swot":"1.0","vision":"1.1","stakeholder-profile":"1.1",
     "mission":"1.2","values":"1.2","value-proposition":"1.2","bet":"1.2","long-term-strategy":"1.2","exit":"1.2","goal":"1.2","customer-experience-strategy":"1.2",
     "strategic-initiative":"1.3","business-model":"1.4"}
for t,o in OWN.items(): RT[t]["owner_declared"]=o

# ---- requests and needs ---------------------------------------------------
REQ=[
 ("RQ1","product-capability","1.2.7","Products (2.0); element per C2.2 re-derivation","0 producers today; Products must declare a writer or the request escalates to a need there"),
 ("RQ2","product-capability","1.2.8","Products (2.0)","joins RQ1 (B8: one request per missing record)"),
 ("RQ3","team-plan","1.1.3","Human Capital (7.0)","0 producers today"),
 ("RQ4","team-plan","1.2.5","Human Capital (7.0)","joins RQ3"),
 ("RQ5","team-plan","1.3.3","Human Capital (7.0)","joins RQ3"),
 ("RQ6","validation-team","1.2.5","Human Capital (7.0)","0 producers today"),
 ("RQ7","telos","1.1.4","venture (0): intake's run declares the write","person-only: a decision card to the founder"),
 ("RQ8","telos","1.2.1","venture (0)","joins RQ7"),
 ("RQ9","telos","1.2.6","venture (0)","joins RQ7"),
 ("RQ10","decision rights","1.4.3","venture (0)","control; person-only, a decision card"),
 ("RQ11","delegation","1.2.5","venture (0)","control; person-only"),
 ("RQ12","founder agreement","1.1.5","venture (0)","control; person-only, signed by persons"),
 ("RQ13","publication policy","1.2.9","venture (0)","control; person-only"),
 ("RQ14","exit","1.1.5","1.2 (1.2.3.3 writes it, see P3)","replaces the old Finance boundary input with 0 producers"),
]
# boundary-only processes: requests they raise (replacing handoffs)
OUTREQ=[
 ("RO1","1.1.4","communicate vision","Marketing and Sales (3.0), owner of marketing-message; External Relationships (12.0) for stakeholder updates"),
 ("RO2","1.1.5","carry out deal","Finance (9.0), owner of ownership; External Relationships (12.0)"),
 ("RO3","1.2.1","communicate mission","Marketing and Sales (3.0), owner of marketing-message"),
 ("RO4","1.2.4","realign","the owner of each misaligned goal or initiative, found by T8 in that function"),
 ("RO5","1.2.5","team plan","Human Capital (7.0), owner of team-plan"),
 ("RO6","1.2.7","refine unit","the owner of each unit record (Products 2.0 for product)"),
 ("RO7","1.2.9","communicate","Marketing and Sales (3.0) and External Relationships (12.0)"),
 ("RO8","1.3.3","inform","each performing function's level 1 owner"),
 ("RO9","1.3.5","start initiative","the function named on the initiative; its owner of project (C2.13 re-derive item)"),
]
NEED=[
 ("N1","customer-experience-strategy","1.2.8 output; read by 1.3.1 and Customer Service (6.0)","1.2 (writers 1.2.8.2 to 1.2.8.4)","new record type, a section of the business-strategy master record; the element 1.2.8 is APQC, so no membership test on an element","proposed"),
 ("N2","long-term-strategy","1.2.3 output; read by 1.2.4, 1.2.5, 1.2.6, 1.2.9, 1.3.1 and the strategic plan","1.2 (writers 1.2.3.1, .2, .4 to .7)","new record type, a keyed map per area in the business-strategy master record","proposed"),
 ("N3","validation-plan","read by 1.3.1; 0 producers, no owner","1.1 (writer 1.1.2.1)","B5 step 5 quick path: 1.1.2.1 (conduct research) declares the write","proposed"),
 ("N4","research-synthesis","read by 1.2.2; 0 producers, no owner","1.1 (writer 1.1.2.3)","B5 step 5 quick path: 1.1.2.3 (assess needs and wants) declares the write","proposed"),
]
DELETED=[("market-anatomy","1.1.1, 1.2.2","market-analysis (1.1.1's own output) covers it; 0 producers"),("marketing-sitemap","1.2.8","not needed to design the experience; 0 producers"),
 ("spend-register","1.1.3","money-summary is derived from it (derive, don't read)"),("requirement","1.2.6, 1.3.1, 1.3.7","moved to Products; objectives and initiatives do not need product requirements"),
 ("validation-go-to-market","1.2.2, 1.2.6, 1.2.7, 1.2.8, 1.3.6, 1.4.1, 1.4.2","go-to-market is Marketing and Sales; 0 producers"),
 ("validation-operations-readiness","1.2.2, 1.2.6, 1.2.7, 1.3.6","not named by any Strategy definition; 0 producers"),
 ("exit-criteria","1.3.1, 1.3.6 (kept as a control on 1.2.6, 1.3.4)","the phase's exit criteria are a venture control, not an input"),
 ("bug","1.3.4, 1.4.2","kept only for 1.2.8.1, which assesses the experience"),
 ("lead-plan, time-box, department, evidence, element-owners, activity-assignments, pillar","as section 11","deleted 15:12Z (unchanged)")]
MAP=[("intake (strategy)","level 1 trigger that opens first runs of 1.1.2, 1.1.3, 1.1.4 and 1.2.1 (see P1)","mapped"),
     ("competitor-review","a scheduled run of 1.1.1","mapped"),("run-experiment","a run of activity 1.1.2.1","mapped"),("bet-review","a run of activity 1.2.2.2 (see P2)","mapped")]
SETTLED=[
 ("1","Customer stakeholder profile owner","C3 (verified) makes 1.1.4.2 its only writer; 1.2.8 reads it and writes the customer-experience-strategy (N1). LCA{1.1.4.2} = 1.1.4, lifted to level 2: owner 1.1. B7's example layout puts stakeholder profiles in business-strategy.json: that line should move to concept-and-vision.json (a fix for B7, not made here)."),
 ("2","Handoff in the boundary-only processes","Each of the six now ends in a typed result (Decision, Computed, Compiled or Request) and raises B8 requests named RO1 to RO9 to the record type's owner. None of them owns a record, as decided."),
 ("3","Strategic plan as a document rung","A key document: Compiled<key-document, strategic-plan> at 1.0, compiled from mission, values, vision, value-proposition, long-term-strategy, goals and initiatives."),
 ("4","Mission route","A section (mission) of process group 1.2's master record, business-strategy.json (B7). Route foundation/mission is retired in the design; the schema's path line is a code change (not built)."),
 ("5","TypeScript sketch","Moves to D2; this draft keeps only the boundary table."),
 ("6","Owner in the runtime view's missing-record reply","owner 1.1 via 1.1.4.2 (from item 1).")]
CHOICES=[
 ("P1","Where intake's writes sit (constraints, problem, profile, pre-registration, telos)",["intake is a trigger that runs the owning processes, which declare the writes (owners stay at level 2)","intake is a level 1 writer (every type it writes moves to owner 1.0)"],0,
  "keeps owners at level 2 and keeps the first producer unblocked, as the prereq-lock model requires"),
 ("P2","Who writes bets",["1.2.2.2 only (bet-review is its run): owner 1.2","1.2.2.2 and 1.3.6: owner 1.0","merge bet into strategic-initiative"],0,
  "a bet is the claim behind an option; 1.3.6 reads it and decides, it does not write it"),
 ("P3","Who owns exit (today a Finance input with no producer)",["1.2.3.3 writes it: owner 1.2","Finance writes it: stays a boundary input with a request to Finance"],0,
  "APQC 1.2.3.3 is named for exactly this; Finance records the money effects of an exit, not the strategy"),
 ("P4","Who writes the telos after intake",["intake only (owner venture); 1.1.4.1 writes vision and reads telos","intake and 1.1.4.1 (owner venture either way)"],0,
  "same owner, fewer writers; the vision is 1.1.4's result"),
 ("P5","validation-pricing and validation-solution",["owned by 1.1 for now (writer 1.1.2.1), revisited when Marketing (3.3.3 pricing) and Products are re-derived","move now to Marketing and Products"],0,
  "if Marketing or Products also writes them, T8 moves them to the venture; that is checked when those functions are re-derived"),
 ("P6","The amendment 1.2.1.4 values activity",["run the formal membership test now (B5 part 4)","keep it marked pending until all 13 functions are re-derived"],0,
  "it is the only amendment in Strategy and the test is cheap"),
]

elements=[]
def addel(i,level,name,apqc_id,definition,children,amend=False,mt=None):
    elements.append(dict(id=i,level=level,apqc_name=name,apqc_id=apqc_id,apqc_text=apqc.get(i,{}).get("text"),definition=definition+" "+D,
                         children=[dict(id=c,name=names.get(c,"Define values and what the business will not do" if c=="1.2.1.4" else c),adds=a) for c,a in children],
                         amendment=amend,membership_test=mt))
addel("1.0",1,names["1.0"],apqc["1.0"]["apqc_id"],defs["1.0"][0],sorted(defs["1.0"][1].items(),key=lambda x:nkey(x[0])))
for g in ["1.1","1.2","1.3","1.4"]:
    addel(g,2,names[g],apqc[g]["apqc_id"],defs[g][0],sorted(defs[g][1].items(),key=lambda x:nkey(x[0])))
for p in sorted(l3,key=nkey):
    addel(p,3,names[p],apqc[p]["apqc_id"],l3[p]["definition"],sorted(l3[p]["adds"].items(),key=lambda x:nkey(x[0])))
for p in sorted(l3,key=nkey):
    for c in kids(p): elements.append(dict(id=c,level=4,apqc_name=names[c],apqc_id="see pcf.json",apqc_text=None,definition=None,children=[],amendment=False,membership_test=None))
elements.append(dict(id="1.2.1.4",level=4,apqc_name=None,apqc_id=None,apqc_text=None,definition="Define values and what the business will not do. "+D,children=[],amendment=True,membership_test="pending (decided 05:24Z, test not run)"))

procs={p:{k:v for k,v in l3[p].items() if k not in("definition","adds")} for p in l3}
for p in procs:
    pr=procs[p]; pr["outputs"]=[dict(type=t,kind=k) for t,k in pr["outputs"]]; pr["inputs"]=[dict(type=t,source=s) for t,s in pr["inputs"]]
    pr["done_conditions"]=[dict(condition=c,check=k,outcome="B11: verified when every done condition is checked by code with evidence") for c,k in pr["done_conditions"]]
    pr["status"]=D
json.dump(dict(meta=dict(function="1.0",stage="design definition, re-derived 2026-12-15",fold_pass="awaiting Torian's verification",
   note="PCF 8.0 has four process groups in 1.0 (1.1 to 1.4) and 24 processes; the brief named three groups, so 1.4 is included."),
   elements=elements,processes=procs,record_types=RT,writes=[dict(type=t,writer=w) for t,w in W],computes=CW,
   requests=[dict(id=a,type=b,importer=c,owner=d,note=e) for a,b,c,d,e in REQ],output_requests=[dict(id=a,process=b,request=c,to=d) for a,b,c,d in OUTREQ],
   needs=[dict(id=a,type=b,raised_by=c,owner_guess=d,proposal=e,status=f) for a,b,c,d,e,f in NEED],
   deleted_reads=[dict(type=a,readers=b,why=c) for a,b,c in DELETED],mapped_workflows=[dict(workflow=a,maps_to=b,status=c) for a,b,c in MAP],
   settled=[dict(item=a,title=b,resolution=c) for a,b,c in SETTLED],
   person_choices=[dict(id=a,question=b,options=c,recommended=r,why=w) for a,b,c,r,w in CHOICES]),open(out,'w'),indent=1)
print("ok",len(elements),len(procs),len(RT))
