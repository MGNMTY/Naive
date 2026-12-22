// Pure inquiry-method router inside ground (EE-393, MethodRun.tla DisputationRequiresSurvey).
// A model classifies the question type; this pure code router picks the inquiry method.
import { Match } from "effect";
import type { InquiryMethod, QuestionType } from "./schema.ts";

export interface InquiryRouteInput {
  readonly question: string;
  readonly classifiedType: QuestionType;
  readonly surveyPositions: number;
}

export interface InquiryRouteDecision {
  readonly question: string;
  readonly classifiedType: QuestionType;
  readonly surveyPositions: number;
  readonly routedMethod: InquiryMethod;
  readonly downgradedFromDisputation: boolean;
  readonly reason: string;
}

/**
 * Pure deterministic router (EE-393):
 * - selection -> standards-survey
 * - missing -> gap-hunt
 * - implementation -> implementation-research (EE-517)
 * - contested with surveyPositions >= 2 -> scholastic-disputation
 * - contested with surveyPositions < 2 -> standards-survey (downgradedFromDisputation = true)
 */
export function routeInquiry(input: InquiryRouteInput): InquiryRouteDecision {
  const positions = Number.isFinite(input.surveyPositions) ? Math.max(0, Math.floor(input.surveyPositions)) : 0;

  return Match.value(input.classifiedType).pipe(
    Match.when("selection", () => ({
      question: input.question,
      classifiedType: input.classifiedType,
      surveyPositions: positions,
      routedMethod: "standards-survey" as const,
      downgradedFromDisputation: false,
      reason: "Selection question routes to standards-survey (EE-393).",
    })),
    Match.when("missing", () => ({
      question: input.question,
      classifiedType: input.classifiedType,
      surveyPositions: positions,
      routedMethod: "gap-hunt" as const,
      downgradedFromDisputation: false,
      reason: "Missing-element question routes to gap-hunt (EE-393).",
    })),
    Match.when("implementation", () => ({
      question: input.question,
      classifiedType: input.classifiedType,
      surveyPositions: positions,
      routedMethod: "implementation-research" as const,
      downgradedFromDisputation: false,
      reason: "Implementation question routes to implementation-research (EE-517).",
    })),
    Match.when("contested", () => {
      if (positions >= 2) {
        return {
          question: input.question,
          classifiedType: input.classifiedType,
          surveyPositions: positions,
          routedMethod: "scholastic-disputation" as const,
          downgradedFromDisputation: false,
          reason: `Contested question with ${positions} surviving survey positions routes to scholastic-disputation (EE-393).`,
        };
      }
      return {
        question: input.question,
        classifiedType: input.classifiedType,
        surveyPositions: positions,
        routedMethod: "standards-survey" as const,
        downgradedFromDisputation: true,
        reason: `Contested question has only ${positions} surviving survey position(s); requires >= 2 before scholastic-disputation, routing to standards-survey first (EE-393).`,
      };
    }),
    Match.exhaustive,
  );
}
