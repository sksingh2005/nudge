# Nudge

**A safe place to practise everyday apps, with a companion who explains each mistake.**

**Try it:** https://nudge-helper.vercel.app

> "Beta, tu hi karde. Galat ho gaya toh?"
> (You do it for me. What if I get it wrong?)

Many parents understand how to book a ticket or pay by UPI. What stops them is the fear of losing money or pressing something they cannot undo. Pilots have simulators, but our parents have to learn on the real app, with real money.

Nudge gives them practice versions of these apps, where nothing is real. A voice companion sits beside them like a son or daughter. When they make a mistake, it explains that mistake at that moment, in their language. As they improve, it helps less.

The goal is to hear: **"Ruk, main khud karti hoon."** (Wait, I'll do it myself.)

Built for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon), December 2026. Track: Learn a New Skill.

## What it looks like

| Home screen, built | Practice screen, design sketch |
|---|---|
| <img src="docs/images/home.png" alt="Nudge home screen with rows for tickets, UPI, food, and a microphone row for other tasks" width="260"> | <img src="docs/images/main-screen-sketch.png" alt="Sketch of a bus booking where the learner picked the wrong date and the companion explains it in Hindi" width="520"> |

## How it will work

1. The learner picks a task, such as a bus or train ticket, a UPI payment, or a food order.
2. They get a small goal, such as "Book a bus to Rampur for Saturday."
3. They do it themselves. If they choose the wrong date, the companion says so kindly and shows where to tap.
4. They can see what the mistake would have caused, then go back and fix it.
5. The next attempt changes the situation, so memorised taps are not enough.

Code decides whether a tap is a mistake, because it knows the goal and the screen. The language model explains and answers questions. It never judges the learner.

## Languages

| Language | On screen | Companion voice |
|---|---|---|
| Hindi (हिन्दी) | Yes | Yes, `roopa_hi_companion` |
| Marathi (मराठी) | Yes | Yes, `ishita_mr_conversational` |
| English | Yes | Yes, `aparna_en_companion` |

The learner picks one language at the start, and each screen uses only that language. The latest wording and English voice still need human listening review; a native speaker has not approved the Marathi.

## Status

| Part | State |
|---|---|
| Idea, design, and architecture | Done, in [`docs/`](docs) |
| Sarvam API checks | Passing with live calls |
| Home screen, bus or train choice, and a choice of Hindi, Marathi or English | Built |
| Website landing page, with design previews of the practices | Built |
| Bus booking practice, with help for a wrong date | Built. Checked in Chrome and opened on a phone in Expo Go |
| Companion voice in Hindi, Marathi and English, with Bulbul | Prepared bus speech in all three languages. Latest Hindi streaming played in iOS Expo Go on a simulator; physical-device review remains open |
| Asking the companion a question by voice | Built with bounded conversation memory, Sarvam recognition and answers, and streamed speech. Synthetic checks pass in all three languages; real microphone and noise checks remain open |
| UPI practice with a shop QR, mobile number, UPI ID, bank account and balance check | Built. Includes wrong names, wrong amounts, a fake refund and a caller asking for a PIN. Checked in Chromium. Phone and language reviews remain open |
| Food practice | Planned |
| Practice apps requested by voice | Planned |

The full task list is in the [checklist](docs/CHECKLIST.md).

## How Nudge uses Sarvam

**Bulbul works in the app today.** It speaks the companion's lines in the bus practice. [`scripts/make-audio.mjs`](scripts/make-audio.mjs) records them in advance, so the companion answers at once and keeps working if the network is slow.

Saaras, Prism and Sarvam Conversations power spoken questions about the current screen. Current screen facts are rebuilt on the server, and code checks each answer before speech. New clients stream live Bulbul audio through the server; prepared audio keeps ready practice usable during an outage. Generated practice apps and automatic language expansion remain planned.

| Product | Job in Nudge |
|---|---|
| Saaras v4 | Hears the learner's questions |
| Sarvam Prism | Works out what they mean, such as a question, a new task, or a report of real fraud |
| Sarvam 105B, on Token Factory | Answers questions about the screen and writes new practice apps |
| Bulbul v4 Flash | Speaks as the companion |
| Sarvam Translate | Brings the companion to more languages, starting with Marathi |

Models, limits, costs, and test results are in [Sarvam products](docs/SARVAM.md).

## Run it

You need Node.js and [pnpm](https://pnpm.io). We use Node.js 24.

```bash
git clone https://github.com/sksingh2005/nudge.git
cd nudge
pnpm install
pnpm web
```

Then open http://localhost:8081. For Android, run `pnpm android` with an emulator or a connected phone.

The screens and prepared speech work without a Sarvam key. For live questions and Sarvam checks, create `.env.local` in the project folder:

```bash
SARVAM_API_KEY=your_key_here
```

Then run:

```bash
node --env-file=.env.local scripts/test-sarvam.mjs
```

Restart the dev server after adding the key. For the focused synthetic conversation/streaming check in all three languages, run `node --env-file=.env.local scripts/test-sarvam.mjs --voice-flow`. The checks use Sarvam credit. Git ignores `.env.local`; the key stays server-side and must never use an `EXPO_PUBLIC_` name.

For Expo Go, start the dev server with `pnpm start` and open its QR code. An installed production native app calls the deployed server configured by Expo Router's `origin`. See the [voice plan and validation notes](docs/VOICE_PLAN.md) for current limitations.

## Safety

- No real bookings, payments, or accounts.
- Every shop, app, train, and fare is invented.
- Nudge never asks for a real PIN, OTP, card number, or password.
- It is a lookalike for practice. Real apps will look a little different.

## Built with

Expo SDK 58, React Native, Expo Router, and TypeScript. One codebase runs on Android, iOS, and the web.

## License

[MIT](LICENSE). The Mukta font has its own open licence, the SIL Open Font License.
