// finance 9.3.4 "Perform financial reporting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
// Two activities say how the month went and write nothing. Three ask for the statements to go before the board, to the authorities and to the owners (EE-543).

import { e9_3_4 } from "./element.ts";
import { boardStatementsRule } from "./9.3.4.5-prepare-statements-for-board-review/has-a-board.ts";
import { filingsAndShareholderReportsRule } from "./9.3.4.6-produce-quarterly-annual-filings-and-shareholder-reports/outside-holders-or-a-filing.ts";
import { activity, asWhen, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { askedAndSaid, asksInCode, opensToAsk } from "../../asks-for-records.ts";
import { saysFigures } from "../../figures-and-words.ts";
import { unitBooks, unitReport } from "./9.3.4.3-perform-business-unit-reporting-review-management-reports/unit-report.ts";
import { costBooks, costReport } from "./9.3.4.4-perform-consolidated-reporting-review-of-cost-management-reports/cost-report.ts";
import { boardFigures, boardPapers, missingForTheBoard } from "./9.3.4.5-prepare-statements-for-board-review/board-papers.ts";
import { reportFigures, reportsWanted } from "./9.3.4.6-produce-quarterly-annual-filings-and-shareholder-reports/filings-and-owners.ts";
import { formLines, returnsWanted } from "./9.3.4.7-produce-regulatory-reports/regulator-returns.ts";

export const program = process(e9_3_4, {
  title: "Perform financial reporting",
  activities: {
    "9.3.4.1": activity({
      title: "Prepare business unit financial statements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.4.2": activity({
      title: "Prepare consolidated financial statements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.4.3": activity({
      title: "Perform business unit reporting/review management reports",
      entry: unitBooks,
      exit: saysFigures("how each unit did is said", [JournalEntry, LedgerAccount, Budget, FinancialStatement, Forecast], unitReport),
      tasks: {},
    }),
    "9.3.4.4": activity({
      title: "Perform consolidated reporting/review of cost management reports",
      entry: costBooks,
      exit: saysFigures("what the whole business spent is said", [JournalEntry, LedgerAccount, Budget, Policy, FinancialStatement, Forecast], costReport),
      tasks: {},
    }),
    "9.3.4.5": activity({
      title: "Prepare statements for board review",
      entry: opensToAsk(boardPapers),
      exit: askedAndSaid(boardPapers, boardFigures, missingForTheBoard),
      when: [asWhen(boardStatementsRule)],
      tasks: asksInCode(boardPapers),
    }),
    "9.3.4.6": activity({
      title: "Produce quarterly/annual filings and shareholder reports",
      entry: opensToAsk(reportsWanted),
      exit: askedAndSaid(reportsWanted, reportFigures),
      when: [asWhen(filingsAndShareholderReportsRule)],
      tasks: asksInCode(reportsWanted),
    }),
    "9.3.4.7": activity({
      title: "Produce regulatory reports",
      entry: opensToAsk(returnsWanted),
      exit: askedAndSaid(returnsWanted, formLines),
      tasks: asksInCode(returnsWanted),
    }),
    "9.3.4.8": activity({
      title: "Perform legal and management consolidation",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: this process and Strategy 1.1.4 each read the
  // requests the other writes, so each would start the other (check-programs, B15 AE-1). Weekly: a month is reported in the first week after it ends.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
});
