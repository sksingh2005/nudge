import type { Picture } from '@/components/art';
import type { Language } from '@/i18n/strings';

/** One line in every language the learner can choose. It may hold {placeholders}. */
export type Text = Record<Language, string>;

export type SpokenLanguage = Language;

/** What the companion says, in beats split by " | ". A recording cannot know today's date, so a line with one needs `spoken`. */
export type Line = Text & {
  spoken?: Record<SpokenLanguage, string>;
  /** The part of the page that each beat is about, in the same order. '' is none. It gets a ring while the beat is said. */
  points?: Point[];
};

export type Point =
  | 'rating' | 'returns' | 'delivery' | 'services' | 'price' | 'cash' | 'online'
  | ''
  | PayOption
  // Payment home.
  | 'search' | 'tiles' | 'pills' | 'people' | 'you'
  // The pages after it. "done" is the button or the tick that leads on.
  | 'camera' | 'slip' | 'entry' | 'code' | 'name' | 'amount' | 'details' | 'keypad' | 'erase' | 'done'
  | 'note' | 'message' | 'choices' | 'decline' | 'tick' | 'privacy';

/** A date is a number: days from today. */
export type Value = string | number;

/** The next such weekday, 1 to 7 days ahead. 0 is Sunday and 6 is Saturday. */
export type DateRef = { weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; plusDays?: number };

/**
 * welcome shows the learner around the screen. today does it for the very first one.
 * kept is for coming back with the choice still there, and unavailable for a tap on something taken.
 */
export type Cue = 'welcome' | 'dateReminder' | 'today' | 'calendar' | 'right' | 'kept' | 'unavailable' | 'stuck' | 'show';

type StepBase = {
  id: string;
  title: Text;
  /** Where to look, for when the learner is stuck or an answer fails. */
  hint: Line;
  guidance?: Partial<Record<Cue, [Line, ...Line[]]>>;
};

export type DateStep = StepBase & { kind: 'date'; field: string; days: number; search: Text };
export type TripStep = StepBase & { kind: 'trip'; field: string; trips: Trip[] };
export type ChooseStep = StepBase & {
  kind: 'choose'; field: string; label: Text; options: ChoiceOption[]; search?: Text; next?: Text;
  sample?: { label: Text; value: Text };
  says?: Says;
};
export type ChoiceOption = { id: string; label: Text; detail?: Text; code?: string; aliases?: string[]; priceInr?: number };
export type RailStep = StepBase & { kind: 'rail'; field: string; trains: RailService[]; next: Text };
export type RailClass = { id: string; code: 'SL' | '3A'; label: Text; priceInr: number; seats: number; coach: string; berth: number };
export type RailService = {
  name: Text; number: string; departs: string; arrives: string; duration: Text; classes: RailClass[];
};
export type SeatStep = StepBase & { kind: 'seat'; field: string; rows: number; taken: number[]; says: Record<SeatPlace, Line> };
export type SeatPlace = 'window' | 'aisle';
export type ReviewStep = StepBase & { kind: 'review' };
export type PayStep = StepBase & { kind: 'pay' };
export type TicketStep = StepBase & { kind: 'ticket' };

export type TransferMethod = 'mobile' | 'address' | 'bank';
export type PayOption = TransferMethod | 'scan' | 'balance' | 'history';
export type PayHomeStep = StepBase & { kind: 'pay-home'; target: PayOption; tiles: Record<PayOption, Text>; says: Says };
export type RecipientStep = StepBase & { kind: 'recipient'; field: 'recipient'; method: TransferMethod; other: Text; says: Says };
export type CallerStep = StepBase & { kind: 'caller'; field: 'caller'; message: Text; accept: Text; decline: Text };
export type ScanStep = StepBase & { kind: 'scan'; point: Text };
export type AmountStep = StepBase & { kind: 'amount'; field: string };
/** Who gets the money and how much, before the PIN. */
export type ConfirmStep = StepBase & { kind: 'confirm' };
export type PinStep = StepBase & { kind: 'pin'; balance?: boolean; says: { wrongPin: Line } };
/** Someone asks the learner for money. Declining it finishes the attempt. */
export type RequestStep = StepBase & {
  kind: 'request';
  field: string;
  amountInr: number;
  from: Text;
  message: Text;
  accept: Text;
  decline: Text;
};
export type ReceiptStep = StepBase & { kind: 'receipt'; balanceInr?: number };

/** What the companion says about each thing the learner can tap. */
export type Says = Record<string, Line>;

export type ChoiceStep =
  | DateStep | TripStep | SeatStep | ChooseStep | RailStep
  | AmountStep | RequestStep | RecipientStep | CallerStep;
export type Step =
  | ChoiceStep | ReviewStep | PayStep | TicketStep
  | PayHomeStep | ScanStep | ConfirmStep | PinStep | ReceiptStep;

export type Trip = {
  id: string;
  name: Text;
  detail: Text;
  departs: string;
  arrives: string;
  duration: Text;
  priceInr: number;
  available: boolean;
  /** What the companion says when the learner chooses it. */
  says?: Line;
};

/** A line may use {weekday}, the day of the chosen date. `whatIf` may use {chosen}, {wanted} and {total}. */
export type Rule = {
  mistakeId: string;
  field: string;
  lines: Pick<Record<LineId, Line>, 'first' | 'selfCorrected' | 'review' | 'consequence'> & Partial<Record<LineId, Line>>;
  check?: { kind: 'allowed'; values: Value[] } | { kind: 'rail-availability' } | { kind: 'rail-class'; code: RailClass['code']; limitInr: number };
  /** Written on the "what would have happened" screen. */
  whatIf: Text;
};

/** Lines for one kind of mistake. Without one, the first line is used. */
type OwnLine = 'today' | 'later' | 'more' | 'less';

export type LineId =
  | 'first'
  | 'again'
  /** The app's own first date is still chosen. */
  | 'today'
  /** The right weekday in a later week. */
  | 'later'
  /** An amount that is too large, or too small. */
  | 'more'
  | 'less'
  | 'selfCorrected'
  /** On the review screen, before paying. */
  | 'review'
  /** On the "what would have happened" screen. */
  | 'consequence'
  | 'finishRight'
  | 'finishFixed';

export type Goal = {
  /** The values that meet the goal. A rule compares the learner's choice with these. */
  wants: Record<string, Value | DateRef>;
  /** Always on screen. It may use {field} for any field in `wants`. */
  short: Text;
  facts: { label: Text; value: Text }[];
  /** What the companion says when the learner taps Start. It may use {field} too. */
  line: Line;
};

/** A variation may bring its own goal, steps and rules. Its step ids must differ from the recipe's. */
export type Variation = {
  id: string;
  initial: Record<string, Value | DateRef>;
  railWaitlist?: { choice: string; position: number };
} & Partial<Pick<Recipe, 'goal' | 'steps' | 'rules' | 'route'>>;

export type Recipe = {
  /** A practice checkout with a base price and saved, fictional details. */
  purchase?: { total: number; priceField?: string; quantityField?: string; payeeField?: string };
  id: string;
  appName: Text;
  picture: Picture;
  /** From one city to another, or from the learner's account to a shop. */
  route: { from: Text; to: Text; fromCode?: string; destinationField?: string };
  bookingFeeInr?: number;
  goal: Goal;
  steps: Step[];
  rules: Rule[];
  /** "plain" comes first. */
  variations: [Variation, ...Variation[]];
};
