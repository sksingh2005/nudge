# Checklist

Work from top to bottom. A task is done only when its "Done when" is true. Dates are targets. An indented checkmark shows which part is complete. The numbered item stays open until its remaining check passes.

**Cut line:** if time runs short, drop work in this order: phase 5, phase 6, task 3.8, food, then the variations that are not "first". Never drop the rest of phases 1 to 3, train, UPI, or phases 7 to 8.

**First variations:** `bus-date`, `bus-name`, `bus-extra`, `train-date`, `train-waitlist`, `upi-collect`, `upi-zero`, and `upi-pending`.

## Phase 0: agree (December 25)

- [x] 0.1 Write the planning docs.
- [x] 0.1a Create the Expo SDK 58 project with pnpm.
- [ ] 0.2 User confirms or changes P1 to P6 in [Decisions](DECISIONS.md). They are used as defaults until then.
- [x] 0.3 User is registered with their Luma email (confirmed by the user on December 25).
- [x] 0.4 User gets a Sarvam API key. It is in `.env.local`.
- [x] 0.5 Joined Discord and checked for judging criteria. [Demo](DEMO.md) records how the score is split.
- [x] 0.6 User says to start building. Step 1 was approved on December 25. Later steps need a new go-ahead.

## Phase 1: foundation (December 25 to 26)

- [x] 1.1 Create a public GitHub repo: https://github.com/sksingh2005/nudge.
- [x] 1.1a Replace Expo's example screens with the Nudge home and ticket screens. Unbuilt practice apps open a short "being built" screen.
- [ ] 1.2 Record the remaining [Sarvam tests](SARVAM.md) for device recordings, real transcripts, full recipe schema and token budget.
  - [x] Saaras, both 105B models and Bulbul responded. The user chose the voices.
- [x] 1.3 Add design tokens and Mukta. Hindi and English passed the 360 px web check. The user confirmed testing both languages on an Android phone on December 30.
- [ ] 1.4 Validate full generated recipes against [all six rejection cases](PRACTICE_APPS.md#mistakes-a-generated-recipe-validator-must-catch) in tests.
  - [x] Ready lessons have types. The current schema covers lesson selection and cab fares.
- [x] 1.5 Write the session reducer and mistake checker. [Session tests](../src/session/practice.test.ts) passed for choosing, continuing, going back and rewinding. The validator in 1.4 applies to generated recipes.
- [x] 1.6 Deploy the app and verify a public API route. The [live link](DEMO.md#the-live-link) opens on a phone. On December 30 the homepage and `/api/recipe` returned HTTP 200. "Book a bus ticket" and "Book a cab" matched their lessons.

## Phase 2: ticket booking, bus first (December 26)

- [x] 2.1 Finish all six bus variations. [Journey tests](../src/session/ticket-journeys.test.ts) passed for `plain`, `bus-date`, `bus-name`, `bus-extra`, `bus-seat` and `bus-moved`.
- [x] 2.2 Checked Home, the bus goal and date selection against [Design](DESIGN.md) in English at 360 × 740 in Chrome on December 30. With text and line heights doubled, the month and Unmute labels fit, all three screens stayed within the page width and the learner could select Saturday and search. A separate A+ check passed through calendar selection.
- [ ] 2.3 Book a plain bus ticket on a phone and compare its movement with [Design](DESIGN.md) and a recording of a real bus app.
  - [x] Built date, bus and seat selection, review, payment, practice PIN and ticket. [Checkout tests](../src/session/ticket-payment.test.ts) verify the shared keypad.
  - [x] Completed a guided booking on the live site in Chrome at 360 × 740 with live API calls blocked. The confirmed practice ticket showed Lucknow to Rampur, Saturday 2 January, Neela Tara Bus, window seat 4 and ₹390, matching the selections.
- [ ] 2.3a Check the December 26 search card on a phone. Confirm that both the date row and calendar select the January goal, Android Back closes just the sheet, and the microphone remains available. Web checks alone do not cover native behaviour.
  - [x] In Chrome at 360 × 740, both the date row and the calendar selected Saturday, 2 January and opened the bus list.
- [x] 2.4 Build the "what would have happened" and finish screens. Checked on the web. The [rewind test](../src/session/practice.test.ts) confirms that **Wapas chalein** keeps the selected bus when the learner goes back to fix the date. Phone motion checks remain under 2.3.

## Phase 3: the companion (December 26 to 27)

- [x] 3.1 Verified the [companion event and support tables](COMPANION.md). [Practice tests](../src/session/practice.test.ts) cover the opening, tours, returns, choices, unavailable seats, corrections, review and finish. [Support tests](../src/session/memory.test.ts) cover variation guidance at all three levels, both hints at levels 1 and 2 and independent review and consequences at level 3. [Question](../src/server/ask-route.test.ts) and [playback](../src/audio/voice.test.ts) tests cover answers, pace and replay.
- [x] 3.2 Compared Quiet, Speaking, Listening, Thinking, Answer and Microphone blocked with [Design](DESIGN.md#companion-strip-states) in Chrome at 360 × 740. On the local Marathi build, a delayed request showed “एक सेकंद”. The answer appeared beneath a one-line question. Expanding showed the whole exchange. Simulated permission denial showed the microphone instructions.
- [ ] 3.3 Have a Hindi speaker read the bus lines aloud and approve them.
  - [x] Prepared Hindi and Marathi tours, tap responses, corrections and hints for each bus screen. Saaras transcribed all 232 recordings correctly on December 26.
- [ ] 3.4 Check playback of every Bulbul bus line on Android.
  - [x] Chrome decoded all 328 local bus MP3s and detected audio in each. All 328 reached the end in a muted, accelerated playback check. Listening approval is separate.
  - [x] The user approved both voices on December 25. The wrong-date correction played in Chrome and Expo Go.
- [ ] 3.5 Measure speech on a phone. It must start within 1.5 seconds of the wrong tap, including the one-second delay.
  - [x] Chrome measured 1.1 seconds in the first check and 1.426 seconds from clicking Sunday to the first correction playback event on December 30.
- [ ] 3.6 Check on a phone that stuck hints never overlap other audio.
  - [x] In Chrome on December 30 with a silent simulated microphone, the introduction ended at 16.0 seconds. The two date hints played at 36.4–44.1 and 65.4–70.5 seconds. No overlap or question upload occurred.
- [ ] 3.7 Repeat the five Hindi questions on Android. Check screen accuracy, the two-sentence limit, microphone permissions and background recovery.
  - [x] In desktop Chrome, [all five recorded questions](SARVAM.md#recorded-hindi-checks-december-30) received answers that fit the bus date screen in one or two sentences.
  - [x] Built `/api/ask` and `/api/speak`. Synthetic Hindi and Marathi speech passed route checks. Headless Chrome completed the flow. See 7.2a for iPhone Safari.
- [x] 3.7a Prism correctly classified [20 of 20 synthetic Hindi recordings](SARVAM.md#recorded-hindi-checks-december-30), including all six fraud reports, independently of local safeguards.
- [ ] 3.7b Check real Hindi and Marathi conversations, repeat, stop, background recovery and failed-network fallback on a phone. Get listening approval for the revised wording.
  - [x] After the iPhone Hindi review, the team added shorter lines, conversation history across taps, replay, streamed speech and English recordings. See the [voice plan](VOICE_PLAN.md).
  - [x] Synthetic Hindi and Marathi recordings triggered repeat and stop through the deployed question route on December 30.
  - [x] [Chrome recovery check](VOICE_PLAN.md#chrome-recovery-check-december-30) passed with simulated page visibility and a silent microphone. Replay worked after returning, and a muted session stayed muted.
- [x] 3.8 Forced `/api/guide` to return HTTP 503 in Chrome. Selecting Sunday played the prepared correction. Selecting Monday next played the alternate correction through to the end.
  - [x] Repeated date mistakes use a different local recording. [Tests](../src/session/practice.test.ts) verify the second explanation with no live request.
- [x] 3.9 Add learner memory, level changes, and next-variation choice. A missed date brings `bus-date` next, including after a reload. Covered in `src/session/memory.test.ts`.
- [x] 3.10 Added rate limits, input checks and fallbacks. [Rate-limit tests](../src/server/allowance-route.test.ts) cover rejected requests. On December 30, 4,645 tests passed with the Sarvam key empty and dotenv disabled, including [ready bus journeys](../src/session/ticket-journeys.test.ts). See 3.8 for the separate playback check.

**Check here:** give the bus app to one person who has not seen it. Fix what confuses them before continuing.

## Phase 4: train, UPI, and food (December 27)

- [ ] 4.0 Book a train ticket on a phone and compare movement with [Design](DESIGN.md).
  - [x] Added bus or train selection and shared ticket screens. [All train variations](../src/session/train.test.ts) passed. Plain, wrong-date and waitlist bookings finished in Chrome at 360 px. See [train research](TRAIN_RESEARCH.md).
- [ ] 4.1 Verify UPI movement against [Design](DESIGN.md) on a phone.
  - [x] [UPI tests](../src/session/upi.test.ts) finish a shop payment, decline a collect request, correct an extra zero and settle a pending payment with the same amount and reference.
  - [x] Built number entry, requests and pending payments with resumption. Chrome checks covered wrong amounts and collect requests. Mobile, UPI ID, bank and balance lessons have second rounds.
- [ ] 4.1a Complete recharge and electricity bills on a phone with recorded guidance, a wrong choice and a correction in each.
  - [x] Both Seekho Pay lessons have Hindi, Marathi and English recordings. [Bill tests](../src/session/bills.test.ts) cover corrections, totals and checkout context.
- [ ] 4.1b On a phone, find the saree, inspect it, fix a checkout mistake and order by cash on delivery or Seekho Pay.
  - [x] Both shopping checkouts passed in Chromium at 360 px with live endpoints blocked and local audio loading. [Tests](../src/session/shopping.test.ts) cover quantity corrections.
- [x] 4.2 Check PIN safety. Done when the PIN is absent from storage, logs, session state, and network requests.
- [ ] 4.3 Verify food ordering movement on a phone against [Design](DESIGN.md).
  - [x] [Food tests](../src/session/food.test.ts) finish every variation through review, order and receipt.
- [ ] 4.4 Have a Hindi speaker approve the train, UPI and food recordings.
  - [x] Prepared Hindi, Marathi and English recordings. Train guidance played in a browser with live companion endpoints blocked.

## Phase 5: "Kuch aur seekhna hai?" (December 28)

- [ ] 5.1 Generate a complete recipe, validate it, try one repair and decline it if still invalid.
  - [x] [The planner](../src/server/sarvam.ts) matches existing lessons and generates cab fares with one retry.
- [ ] 5.2 Confirm that a spoken request opens a lesson on a phone.
  - [x] In desktop Chrome, the deployed site transcribed a synthetic Hindi train request, displayed the transcript for confirmation and opened the train lesson after confirmation.
  - [x] After adding a bus example, the local API matched both "Book a bus ticket" and "I want to practise booking a bus ticket" on December 30. A cab to the bus station still matched a cab, and knitting returned no lesson.
  - [x] Built voice input, transcription confirmation and waiting screens. [Routing tests](../src/screens/home/voice-result.test.ts) cover confirmed lessons and missing matches.
- [x] 5.3 Try gas booking, recharge, electricity bill, cab, and doctor appointment. Done when at least four of five can be finished, and the result is written down. On December 28, [automated booking tests](../src/session/bookings.test.ts) reached the receipt for all five through the practice reducer and checked simulated payment amounts. Separate tests cover the cash refill. Recorded Hindi, Marathi and English requests for the two new tasks each returned the intended lesson through the live API. Phone testing remains under 5.2.
- [x] 5.4 Checked an unsupported request (knitting a scarf) and a harmful one (bullying someone) on December 30. The live API returned no lesson for either. The [request screen](../src/screens/home/voice-lesson.tsx) offers different wording or a choice from the list.

## Phase 6: second language (December 28 to 29)

- [ ] 6.1 Have a Marathi speaker approve the translated bus and UPI lines.
  - [x] Marathi text and recordings are available for both lessons.
- [x] 6.2 Completed the deployed Marathi bus lesson in Chrome. A synthetic Marathi recording asking which day to travel received a live Marathi reply naming Saturday, 2 January. The speech endpoint returned HTTP 200. The final practice ticket confirmed Lucknow to Rampur, window seat 4 and ₹390.
  - [x] Marathi recordings are available. [Synthetic conversations](SARVAM.md) passed in Hindi, Marathi and English.
- [ ] 6.3 Get native-speaker approval for Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati, Punjabi and Odia.
  - [x] Each preview language has local screen text and 25 recordings. A synthetic spoken question passed in each.

## Phase 7: real people (December 28 to 29)

- [x] 7.1 Confirm that learners can start on their own. After Maa introduced Nudge, [four friends got started independently](SUBMISSION.md#who-has-tried-it), as reported by Maa.
- [ ] 7.1a Watch two or three parents get started on their own. Done when notes say where each person paused or stopped and what they said.
- [x] 7.2 Fix the three biggest problems. Done when each has been retried. Confirmed by the user on December 30.
- [x] 7.2a Test the microphone and audio on an iPhone in Safari. Done when one spoken question is answered, or the limit is written in the README. Confirmed by the user on December 30.
- [ ] 7.3 Check text at 200%, reduced motion, captions, and contrast. Done when every rule under Accessibility in [Design](DESIGN.md) passes.
  - [x] Checked enlarged text in 2.2, caption expansion in 3.2 and the reduced-motion demo in 8.5. The checked theme text pairs measured at least 6.06:1. The control outline measured 3.45:1 on the page and 3.80:1 on white. Screen reader announcements, icon labels and non-colour cues still need a full review.

## Phase 8: submit (December 29)

- [x] 8.1 Choose the name: Nudge.
- [ ] 8.2 Time a new learner reaching the first correction within 60 seconds.
  - [x] [Demo tests](../src/session/demo.test.ts) verify the one-tap correction, Hindi audio and English captions at `/demo`.
- [ ] 8.3 Have someone new run the project from the [README](../README.md).
  - [x] Documented setup, Sarvam use, limits and learner feedback. The December 29 review matched lessons and voice requests to the code.
- [x] 8.4 Record the video from [Demo](DEMO.md). Done when it is uploaded and opens without sign-in. The 3:59 video went live on December 29 and downloads without sign-in.
- [ ] 8.5 Run the live demo on Android and iPhone and check remaining Sarvam credits.
  - [x] In desktop Chrome at 1366 × 768 with reduced motion enabled, the live demo reached the Sunday correction, showed the consequence and accepted Saturday on both the guided and independent trips. The final ticket showed ₹0 charged.
- [ ] 8.6 Submit before 12 AM IST on December 30, when the [FAQ](https://www.sarvam.ai/year-end-hackathon/faq) says the hackathon ends. Use the instructions on Discord and the draft in [Submission](SUBMISSION.md). Done when a confirmation is received.

## Every day

- [x] Committed and pushed the [voice checks](https://github.com/sksingh2005/nudge/commit/a3370fcf187f1cb7d0f539980589a679e274797f) to `main` on December 30.
- [x] Submitted a progress update using the registered email.
- [x] Posted a short clip with the event tags.
