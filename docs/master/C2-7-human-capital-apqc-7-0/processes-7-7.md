# Human capital: the processes of 7.7 Manage employee information and analytics

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 7.7.1 Manage reporting processes (APQC 10522)

Definition: Gives management and the authorities the information about the workforce they need, compiled from the records. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period ends, or someone asks |
| End state | a report compiled per audience |
| Primary output | hr-report |
| Outputs | hr-report (Compiled) |
| Inputs | people (function); team-plan (function); hr-objective-realization (computed); obligation (boundary) |
| Controls | publication policy |
| Mechanisms | code (store, compute, compile) |
| Measures | reports on time |
| Done conditions | every number shows its arithmetic [code: computed with lineage] |

APQC note (verbatim): "Providing information and reports regarding employees to management."

### 7.7.2 Manage employee inquiry process (APQC 10523)

Definition: Takes an employee's request for clarification or claim of wrong treatment, records it and answers it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person asks |
| End state | the inquiry answered, or turned into a grievance (7.4.4) |
| Primary output | employee-case |
| Outputs | employee-case (Stored) |
| Inputs | people (function); policy (boundary) |
| Controls | delegation |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | days to answer |
| Done conditions | each inquiry has an answer or a link to a grievance [code: reference check] |

APQC note (verbatim): "Handling instances where an employee believes that he/she has been inappropriately treated or he/she desires clarification. Encourage employees to inquire when needed. Record and clarify the issues for which the enquiry has been made."

### 7.7.3 Manage and maintain employee data (APQC 10524)

Definition: Keeps one entry per person who works on the business, founders included, each field with a source, a date and a retention rule. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a hire, a change of seat, or a retention date |
| End state | every field has a source and a date; nothing held past its date |
| Primary output | people |
| Outputs | people (Stored) |
| Inputs | people (own); obligation (boundary); connection (boundary) |
| Controls | no personal data beyond what the work needs |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | fields without a source (should be 0) |
| Done conditions | each field has a source and a date [code: schema decode]; each removal is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Capturing and updating employee information and data and information on the employees."

### 7.7.4 Manage human resource information systems (APQC 10525)

Definition: Keeps the systems that hold HR data connected and in step, and asks IT for each connection. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a system is added or fails |
| End state | each HR system has a connection owned by IT |
| Primary output | request: HR system connection |
| Outputs | request: HR system connection (Request) |
| Inputs | connection (boundary); money-summary (boundary) |
| Controls | none |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile) |
| Measures | HR systems without a connection |
| Done conditions | every HR system named has a connection or a request [code: reference check] |

APQC note (verbatim): "Administering and maintaining HR information systems that take care of activities related to HR, accounting, management, and payroll."

### 7.7.5 Develop and manage employee measures (APQC 10526)

Definition: Reads the measures of the workforce from the records and asks Capabilities to hold each measure. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a measure is added or a period ends |
| End state | readings computed for every measure |
| Primary output | employee measure readings |
| Outputs | employee measure readings (Computed); request: employee measure (Request) |
| Inputs | measure (boundary); people (function); goal (boundary); activity-summary (venture) |
| Controls | none |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge) |
| Measures | measures with a reading |
| Done conditions | each reading cites its measure [code: reference check] |

APQC note (verbatim): "Creating and maintaining performance metrics for employees. Create and manage a strategic system of data and statistics to accurately gauge each employee's information. Consider productivity metrics, efficiency metrics, training metrics, etc."

### 7.7.6 Develop and manage time and attendance systems (APQC 10527)

Definition: Plans who works when, and records and approves the hours worked. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period opens, or a person submits hours |
| End state | the schedule accepted and each timesheet approved by a named person |
| Primary output | timesheet |
| Outputs | timesheet (Stored); shift-schedule (Stored); hours worked (Computed) |
| Inputs | people (function); obligation (boundary); connection (boundary); role (function) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | timesheets approved on time |
| Done conditions | each shift satisfies the labour rules it cites [code: rule check]; only an approved timesheet is read as hours worked [code: state check] |

APQC note (verbatim): "Developing and maintaining systems for managing the time and attendance of employees. Routinely upgrade the process and systems that track when employees start and stop work, the department where the work is performed, attendance in addition to tracking meals and breaks, the type of work performed, and the number of items produced."

### 7.7.7 Develop workforce analytics (APQC 21441)

Definition: Designs a workforce analysis: who needs it, the questions, the method, and the data it will read. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.7.7.1 Determine stakeholder requirements | stakeholder requirements |
| 7.7.7.2 Identify research questions | research questions |
| 7.7.7.3 Select workforce analysis methodology | the method |
| 7.7.7.4 Identify workforce data sources | the data sources (record types) |
| 7.7.7.5 Gather workforce data | gathered data, as a read of those records |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person asks a question the reports cannot answer |
| End state | the analysis design computed and accepted |
| Primary output | workforce analysis |
| Outputs | workforce analysis (Computed) |
| Inputs | people (function); goal (boundary); activity-summary (venture); timesheet (own) |
| Controls | none |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile) |
| Measures | questions answered |
| Done conditions | every data source is a record type [code: reference check] |

APQC note (verbatim): "Understand, develop, and gather workforce data in support of stakeholder requirements."

### 7.7.8 Implement workforce analytics (APQC 21447)

Definition: Turns the analysis into insights and asks the port to send them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.7.8.1 Transform workforce analysis data | transformed data |
| 7.7.8.2 Develop insights into workforce analytics outcomes | insights |
| 7.7.8.3 Communicate workforce analysis outcomes | a request to send them |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an analysis design is accepted |
| End state | insights computed and sent |
| Primary output | workforce insights |
| Outputs | workforce insights (Computed); request: send insights (Request) |
| Inputs | workforce analysis (computed); people (function) |
| Controls | publication policy |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge) |
| Measures | insights acted on |
| Done conditions | every insight cites its data [code: reference check] |

APQC note (verbatim): "Transform, develop, and communicate workforce data into analytics in support of organizational requirements."

### 7.7.9 Manage/Collect employee suggestions and perform employee research (APQC 10530)

Definition: Collects suggestions from the people who work on the business and keeps them as records. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person makes a suggestion |
| End state | each suggestion recorded and answered |
| Primary output | employee-suggestion |
| Outputs | employee-suggestion (Stored) |
| Inputs | people (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge) |
| Measures | suggestions answered |
| Done conditions | each suggestion has an answer [code: state check] |

APQC note (verbatim): "Procuring and handling suggestions from employees, and performing research on employees. Manage and analyze the programs that help the organization to tap into employee ideas for improving the organization's processes and/or products. Use surveys, focus groups, and other data-gathering methods to find out the attitudes, opinions, and feelings of members of an organization."
