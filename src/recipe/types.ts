import type { Picture } from '@/components/art';
import type { Language } from '@/i18n/strings';

/** One line in every language the learner can choose. It may hold {placeholders}. */
export type Text = Record<Language, string>;

/** A date is a number: days from today. */
export type Value = string | number;

/** The next such weekday, 1 to 7 days ahead. 0 is Sunday and 6 is Saturday. */
export type DateRef = { weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; plusDays?: number };

type StepBase = { id: string; title: Text };

export type DateStep = StepBase & { kind: 'date'; field: string; days: number };
export type TripStep = StepBase & { kind: 'trip'; field: string; trips: Trip[] };
export type SeatStep = StepBase & { kind: 'seat'; field: string; rows: number; taken: number[] };
export type ReviewStep = StepBase & { kind: 'review' };
export type TicketStep = StepBase & { kind: 'ticket' };

export type ChoiceStep = DateStep | TripStep | SeatStep;
export type Step = ChoiceStep | ReviewStep | TicketStep;

export type Trip = {
  id: string;
  name: Text;
  detail: Text;
  departs: string;
  arrives: string;
  duration: Text;
  priceInr: number;
  available: boolean;
};

/** Lines may use {chosen} and {wanted}. `whatIf` may also use {total}. */
export type Rule = {
  mistakeId: string;
  field: string;
  lines: {
    first: Text;
    again: Text;
    selfCorrected: Text;
    finishRight: Text;
    finishFixed: Text;
    whatIf: Text;
  };
};

export type Goal = {
  /** The values that meet the goal. A rule compares the learner's choice with these. */
  wants: Record<string, Value | DateRef>;
  /** Always on screen. It may use {field} for any field in `wants`. */
  short: Text;
  facts: { label: Text; value: Text }[];
};

export type Variation = { id: string; initial: Record<string, Value | DateRef> };

export type Recipe = {
  id: string;
  appName: Text;
  picture: Picture;
  route: { from: Text; to: Text };
  goal: Goal;
  steps: Step[];
  rules: Rule[];
  /** "plain" comes first. */
  variations: [Variation, ...Variation[]];
};
