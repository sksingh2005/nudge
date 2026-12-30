# Architecture

## Stack

One Expo SDK 58 project, installed with pnpm, runs on Android, iOS, and the web. Expo Router provides screens and API routes. TypeScript is strict. There is no database and no sign-in.

| Need | Package | Installed |
|---|---|---|
| Screens and API routes | `expo-router` | Yes |
| Playing and recording audio | `expo-audio` | Playback and hands-free recording |
| Learner memory | `@react-native-async-storage/async-storage` | Yes |
| Fonts | `expo-font` with Mukta files | Yes |
| Data validation | Plain TypeScript checks | Yes. `zod` is not installed. Consider it only for generated recipes |
| Tests | `jest-expo` | Yes |

API routes need a server, so keep `web.output` set to `server` in `app.json`. The host is Vercel. `vercel.json` builds the site, and `api/index.js` passes page and API requests to Expo's server. Do not add other files to the root `api/` folder. Our own API routes go in `src/app/api/`. Native builds must call the deployed address, so set the `origin` option of the `expo-router` plugin.

Judges use the web link. Every feature must work there first, then on an Android phone.

## How it fits together

```mermaid
flowchart LR
  tap[Learner taps] --> session[Session reducer]
  recipe[Recipe data] --> session
  session --> check[Mistake checker]
  check --> policy[Companion policy]
  policy -->|prewritten line| player[Audio player]
  policy -->|ordinary tap| guide[/api/guide/]
  mic[Learner speaks] --> ask[/api/ask/]
  ask -->|repeat, stop, fraud, unclear| player
  request[Voice request on Home] --> newapp[/api/recipe/]
  guide --> speak[/api/speak/]
  ask -->|answer| speak
  player -->|line without a recording| clip[/api/clip/]
  speak --> player
```

The reducer, checker, and policy are pure functions. They do not call the network, read the clock, or touch the device. A small React hook runs timers and requests for them.

## Who owns what

| State | Owner |
|---|---|
| Practice content | Recipe, resolved once for today's date |
| Current step, choices, and events of an attempt | Session reducer |
| Whether a choice is wrong | Mistake checker, calculated from the recipe and choices |
| Whether the companion speaks now | Companion policy |
| What is playing or recording | Audio controller |
| Levels and past mistakes | Learner memory in device storage |

Do not store a calculated value, such as `hasMistake`, in the session.

## Files

This is an outline. The code is the source of truth.

```text
src/
	app/                      routes only
		_layout.tsx
		index.tsx             Home on phones, landing page on the web (screens/start)
		home.tsx              Home at /home
		ticket.tsx            bus or train choice
		language.tsx          change language
		practice/[recipeId]/    goal, then one route for every step
		api/ask+api.ts        learner's question in, answer out
		api/guide+api.ts      short live reaction to an ordinary tap
		api/clip+api.ts       speech for a known line with no bundled recording
		api/recipe+api.ts     matches a voice request to a lesson
		api/speak+api.ts      text to speech
	screens/                  landing, home, ticket, goal, practice, what-if, finish
	components/               companion strip, practice bar, one per step kind
	i18n/                     text in each language, and the saved choice
	recipe/                   types and one file for each practice app
	session/                  reducer, mistake checker, totals, next variation, learner memory
	companion/                policy, prewritten lines
	audio/                    player, recorder
	server/                   Sarvam client and prompts, used only by api/
	theme.ts                  design tokens
scripts/
	make-audio.mjs            prepares audio for ready recipes
	android-clips.mjs         writes the Android clip list, run by make-audio
assets/audio/                 prepared audio files
```

Tests sit beside the file they test.

## What is built

The bus app runs on a smaller version of the types below. The code is the contract for these parts: `src/recipe/types.ts`, `src/session/session.ts`, and `src/companion/decide.ts`. The rest of this section is the plan for what comes next, so change it when the code shows a better shape.

| To change | Edit |
|---|---|
| Words, prices, buses, seats, or the goal | `src/recipe/bus.ts` |
| A new practice app | Add a recipe and list it in `src/recipe/index.ts` |
| A new kind of screen | Add a step type, a screen in `src/screens/practice/steps/`, and one case in its `index.tsx` |
| When the companion speaks | `src/companion/decide.ts` |
| What the companion says aloud | The words in the recipe, then `pnpm make-audio`. A test fails if you forget |
| The Android app | `eas.json`, profile `apk`. Raise `versionCode` in `app.json` for each release |
| The voices | `voices` in `src/audio/spoken.ts`, then `pnpm make-audio` |
| What counts as a mistake | `src/session/session.ts` |
| Speed of movements and waits | `src/motion.ts`, and `slide.css` for the web |

Differences from the plan below:

- `goal.wants` holds the right values. A rule names a field and its lines, and has no `accepted` list.
- The session stores the open screen's name in place of `phase` and `stepIndex`. Screens report it with `arrive`, so there is no `continue` or `back` action.
- `explain` marks a mistake as explained. A one second timer sends it, or **Continue** does.
- Support levels 1, 2 and 3 control when help arrives. In Bus, the learner picks a mode that sets the starting level. Changing help during a journey keeps the same route and goal.
- The bus journey ID identifies a guided variation, a rotating task or a pair of cities for exploration. The app and server rebuild the same route, fares and seats from that ID. Explore has no date rule and does not change lesson progress.

### Home and learning progress

Android and iOS push `/lessons`, `/learning-path` and `/tap-practice` onto the native stack. Each uses one localized header. On the web these remain views within Home.

[My learning path](../src/screens/home/journey.tsx) groups 16 lessons under Travel, Money and bills, and Everyday needs. Spot a scam stays separate. Practise tapping lets the learner switch between a bus and a train and open the chosen lesson. This exercise leaves lesson progress unchanged.

[Lesson suggestions](../src/session/journey.ts) start with Bus. After a correction or an unfinished saved visit, Home suggests the same lesson again. Otherwise it looks for a lesson without a recent completion, starting with the rest of the same group. If every lesson has a completion, it suggests the last one. These suggestions never lock a lesson or restore a half-filled screen.

Progress labels use the recent visits saved for each lesson. A completed independent attempt with no mistakes earns the independent label. Other completions count as practice. [Text size](../src/text-size.ts) is saved separately, so clearing progress keeps the preferred text size.

### Hands-free practice

Optional step guidance holds ordered welcome, right, stuck and show lines. The practice reducer rotates them and counts hints per visit. The provider times the one-second explanation and checks activity before each hint. The reducer tracks repeated interactions locally. Only the first hint can move from 20 to 10 quiet seconds. `welcome` is the tour of a screen, `kept` is for coming back to a choice, and `unavailable` answers a tap on something taken. `says` on a trip or seat step answers each choice. `beatsOf` in `src/audio/spoken.ts` resolves the name and weekday and joins the entire short explanation into one recording, for both the captions and `make-audio`. `src/learner.ts` keeps the name on the device.

The question hook serializes recorder opens and closes. A new choice, navigation, mute, background or payment cancels the current turn. Playback completion starts listening again. On Android and most browsers the recorder is also open during playback. `listenOver` compares each sample with what is left of the companion's own voice, and the same recording goes on when the learner cuts in. The app then sends what was being said as `spoken`, and `withoutEcho` removes it from the start of the transcript. It never reaches the model. A 100 ms meter sample drives both the bars and local speech detection. Discard quiet clips, rest after 60 seconds and resume on activity. Keep at most six signed replies and their questions in memory within the attempt, across taps and screen changes. Clear them on new attempt, language/name change or spoken stop. Validate shape, lengths, language and answer signature server-side; pass bounded user/assistant messages as conversational context. Current server-rebuilt screen facts take precedence. Preserve the last spoken line for repeat.

`/api/ask` advertises streaming support on an answer. The client resolves `/api/speak` against the actual response URL, so Metro, previews and production use their own API server. A signed header on GET carries the text and language. The server validates it before forwarding Bulbul's 24 kHz MP3 stream. Native `expo-audio` plays the remote source with headers and a small forward buffer. Web uses MP3 MediaSource where supported and falls back to a complete Blob otherwise. New speech, mute and navigation cancel remote playback. The existing POST route remains compatible with older deployments/clients. Both audio sources use the same 24 kHz synthesis profile. The practice controller applies a spoken speed preference locally during playback. Recipe thought separators do not create separate synthesis requests, except in a line with `points`, where each thought is one recording so that the ring can follow it; the existing bounded caption scroll area shows the complete utterance.

## Core types

These are the starting contract. Change them here first if the bus app proves them wrong.

### Recipe

```ts
type Value = string | number | boolean;
type LineId = string;
type Line = Record<Language, string> & { spoken?: Record<Language, string>; points?: Point[] };

type Recipe = {
	version: 1;
	id: string;
	appName: string;
	source: "ready" | "generated";
	goal: Goal;
	steps: Step[];
	total?: Total;
	variations: Variation[];               // "plain" is always first
	lines: Record<LineId, Line>;           // everything prewritten that may be spoken
};

type Goal = { line: LineId; facts: Fact[] };
type Fact = { id: string; label: Line; value: string };

type Total = {
	items: { priceField: string; countField?: string }[]; // price of the chosen option
	feesInr: number;
	limitInr?: number;
};

type StepBase = {
	id: string;
	title: Line;
	button: Line;
	realAppWord?: string;                  // "Continue": the English a real app may show, mentioned once
	hintLine: LineId;                      // where to look
	helpLine: LineId;                      // which control, and why
};

type Step =
	| (StepBase & { kind: "choose"; field: string; options: Option[]; searchable: boolean })
	| (StepBase & { kind: "date"; field: string; days: number })      // shows 0 to days - 1, where 0 is today
	| (StepBase & { kind: "seat"; field: string; seats: Option[] })
	| (StepBase & { kind: "number"; field: string; unit: "inr" | "count"; min: number; max: number })
	| (StepBase & { kind: "text"; field: string; example: string })
	| (StepBase & { kind: "request"; field: string; message: Line; acceptLabel: Line; declineLabel: Line; finishOn?: "accept" | "decline" })
	| (StepBase & { kind: "review"; extras: Extra[] })
	| (StepBase & { kind: "pin" })
	| (StepBase & { kind: "result"; status: "done" | "pending" });

type Option = { id: string; label: Line; detail?: Line; priceInr?: number; available: boolean };
type Extra = { field: string; label: Line; priceInr: number };      // value is true or false

type DateRef = { weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; plusDays?: number }; // 6 is Saturday

type Rule = {
	mistakeId: string;
	stepId: string;                        // where Wapas chalein and Edit return to
	field: string;
	accepted: (Value | DateRef)[];         // any other value is this mistake
	factId: string;                        // the goal fact that makes it wrong
	line: LineId;                          // spoken on the step itself
	reviewLine: LineId;                    // spoken on review, points to Edit
	whatIf: { headline: string; lossInr: number | { over: number; perUnitInr?: number } };
};

type Note = { stepId: string; when: "enter" | "leave"; line: LineId };

type Variation = {
	id: string;
	teaches: string[];                     // mistakeIds
	goal?: Goal;                           // replaces the recipe goal
	steps?: Step[];                        // replaces the whole step list
	initial: Record<string, Value | DateRef>;
	layout: "usual" | "moved";
	notes: Note[];
	rules: Rule[];                         // the complete rules for this variation
};
```

- `buildAttempt(recipe, variationId, today)` applies the variation and turns each `DateRef` into days from today. The rest of the code sees only the result. "Next weekday" is 1 to 7 days ahead, and `days` in a date step is at least 9, because on a Saturday `bus-date` preselects day 8.
- `lossInr: { over: 250 }` means the entered amount minus 250, and never less than 0. For a count, `perUnitInr` turns the extra units into rupees.
- `totalInr` adds the price of every extra that is switched on.
- On a `request` step, tapping either label records `accept` or `decline` and moves on. There is no **Continue**.
- Only `upi-collect`, `upi-pending`, and variations with different options need `steps`.
- `finishOn` ends the attempt when the learner gives that answer. `upi-collect` uses `"decline"`.
- `upi-pending` uses a `result` with status `pending`, then a `choose` step with **Check history** and **Pay again**, then a `result` with status `done`.

### Session

```ts
type Level = 1 | 2 | 3;

type Session = {
	recipeId: string;
	variationId: string;
	level: Level;
	phase: "goal" | "practice" | "whatIf" | "finish";
	stepIndex: number;
	choices: Record<string, Value>;
	explained: string[];                   // mistakeIds explained for the current value
	events: SessionEvent[];
};

type SessionEvent =
	| { type: "chose"; field: string; value: Value }
	| { type: "mistake"; mistakeId: string }
	| { type: "selfCorrected"; mistakeId: string }
	| { type: "hint"; stepId: string; strength: "look" | "show" }
	| { type: "asked"; stepId: string };

type Action =
	| { type: "start" }
	| { type: "choose"; field: string; value: Value }
	| { type: "continue" }
	| { type: "back" }
	| { type: "edit"; stepId: string }      // from the review screen
	| { type: "explained"; mistakeId: string }
	| { type: "hintGiven"; strength: "look" | "show" }
	| { type: "questionAsked" }
	| { type: "setLevel"; level: Level }
	| { type: "openWhatIf"; mistakeId: string }
	| { type: "rewind"; mistakeId: string };

type PolicyInput = {
	attempt: Attempt;                      // returned by buildAttempt
	previous: Session;                     // before the last action
	session: Session;                      // after it
	lastAction: Action["type"];
	msSinceTouch: number;                  // a scroll or key press also resets it
	audioPlaying: boolean;
};

type CompanionMove =
	| { type: "silent" }
	| { type: "say"; lines: LineId[]; highlight?: string } // played in order
	| { type: "explain"; rule: Rule; highlight: string; reword: boolean };

type Memory = Record<string, {             // key is recipeId
	level: Level;
	recent: { variationId: string; mistakeIds: string[]; completed: boolean; independent: boolean }[]; // last five attempts
}>;

type Settings = { learnerName: string; language: string };  // from first launch

function buildAttempt(recipe: Recipe, variationId: string, today: Date): Attempt;
function reduce(session: Session, action: Action, attempt: Attempt): Session;
function findMistakes(session: Session, attempt: Attempt): Rule[];
function totalInr(session: Session, attempt: Attempt): number | null;
function decide(input: PolicyInput): CompanionMove;
function nextVariation(memory: Memory, recipe: Recipe): string;
```

- `findMistakes` checks only fields that have a value, on steps the learner has reached. A field with no value is not a mistake, but **Continue** stays disabled until it has one. Extras start as `false` unless `initial` sets them.
- `continue` follows "Exact timing" in [Companion](COMPANION.md#exact-timing). When it holds the learner on a step, the reducer records the mistake and leaves `stepIndex` alone.
- `decide` compares `previous` with `session`. If `continue` left `stepIndex` unchanged, the learner was held. If it changed, the learner left the previous step. A value is preselected if the attempt has no `chose` event for its field.
- When a leave note and the finish line fall together, `say` carries both, with the note first. `upi-collect` needs this.
- `edit` opens the given step and keeps every choice. **Continue** then moves forward one step at a time.
- Choosing a new value removes that field's mistake from `explained`.
- A tap on an unavailable option selects nothing. The option shows "Not available".
- The practice PIN never enters `choices`. The PIN screen dispatches `continue` when the digits match.
- The attempt ends when the learner reaches a `result` with status `done`, or gives a `finishOn` answer. If a mistake remains, show `whatIf` in place of the result. The learner must never see a success message for a wrong booking.

## API routes

| Route | Input | Output |
|---|---|---|
| `POST /api/ask` | Audio file, up to 25 seconds, and the recipe id, variation, date, screen, choices, language and up to six recent exchanges | `AskResult` in `src/companion/ask.ts` |
| `POST /api/guide` | The same screen context and the known line for that moment | A signed answer, or the prepared line is used |
| `GET /api/clip` | Language and the ID of a known line | Speech for that line |
| `POST /api/recipe` | Spoken request, then confirmed task text | `{ heard }` then `{ id }`. A null ID leaves the ready lessons available. Only validated cab fares can vary in the generated ID. |
| `POST /api/speak` | An answer from `/api/ask`, its language and its signature | MP3 audio |
| `GET /api/speak` | URL-encoded JSON in `x-nudge-speech` containing the signed answer and language | Streaming MP3; no text or key in its URL |

`/api/ask` rebuilds the attempt from our own recipe, so the app cannot send its own facts. `src/companion/brief.ts` writes those facts, including what code found wrong. The meaning is `question`, `repeat`, `newTask`, `stop`, `realFraud`, or `unclear`. Saaras runs first, then Prism and Sarvam-105B together. The fraud keyword check in code runs too, and either one can set `realFraud`.

The routes validate input, call Sarvam, validate output, and return. They never decide whether the learner is right. An answer is replaced by the step's hint if it has a number or date that is not in the facts, uses another script, or says that all is well while there is a mistake.

## When Sarvam fails

| Failure | What the learner gets |
|---|---|
| No speech audio | The caption, with no error |
| `/api/guide` takes over 900 ms or fails | The prewritten line |
| Prism fails | The intent is `question`, unless the fraud keyword check matches |
| Sarvam-105B fails or its answer is refused | A retry caption and listening; do not restart the completed instruction |
| `/api/ask` fails or hears nothing | No speech or unclear speech gets silence. After a failed request the companion shows a retry caption and keeps listening. Network failures do not mute the learner. |
| The microphone is blocked | How to turn it on, and that practice works without it |
| `/api/recipe` fails validation twice | An honest message and the ready practice apps |

Ready recipes ship with prepared audio, so a whole ready session works without Sarvam. Prepared audio must come from Bulbul.

## Public link safety

- Give learner questions and their speech a per-IP allowance of 24 requests per minute and 360 per hour. Automatic guidance and its speech have a separate allowance of 12 requests per minute and 120 per hour, including failed model calls. One voiced turn takes two requests. Exhausted guidance falls back to prepared recordings without consuming question capacity. These in-memory guards are partial because server instances do not share memory.
- The prepaid Sarvam balance is the hard limit on spending. Do not turn on automatic top-up. Check the balance daily.
- Refresh quiet recordings at 24 seconds. A question already starting can continue to 28 seconds. `/api/ask` also rejects files over 1 MB, because Chrome recordings may carry no duration.
- `/api/speak` reads out only text signed by `/api/ask` or `/api/guide`. The signature binds automatic speech to the guidance allowance; GET and POST derive the purpose from that signature, never from a client-supplied purpose field. Existing question signatures remain compatible. Answers are at most 300 characters.
- Do not save recordings or transcripts. Do not log request bodies.
- Remove the PIN step from any context sent to a model.
- Render model output as text, never as HTML.

## What to test

- Every variation of every ready recipe can be finished correctly.
- Every rule fires for a wrong value and stays silent for an accepted one.
- The policy speaks at the right time at each level.
- `rewind` keeps earlier correct choices.
- The validator rejects each bad case listed in [Practice apps](PRACTICE_APPS.md).

### Responsive guidance

`POST /api/guide` accepts a bounded AskContext and known current-screen recording ID. `readContext` validates an optional lastSaid as either a known prepared clip or signed live text. The guide route refuses unknown cues, uses code to keep mistakes on deterministic recordings, and calls Sarvam with a code-defined action description. Generated text uses the existing validation and signing path. The client waits at most 900 ms for optional guidance, then plays prepared speech; navigation/mute abort stale requests. The last issued line also accompanies real spoken questions, separate from the last six actual answered exchanges. It may have been interrupted, so it is context rather than proof of what the learner heard.
