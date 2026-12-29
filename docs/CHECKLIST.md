# Checklist

Work from top to bottom. A task is done only when its "Done when" is true. Dates are targets.

**Cut line:** if time runs short, drop work in this order: phase 5, phase 6, task 3.8, food, then the variations that are not "first". Never drop the rest of phases 1 to 3, train, UPI, or phases 7 to 8.

**First variations:** `bus-date`, `bus-name`, `bus-extra`, `train-date`, `train-waitlist`, `upi-collect`, `upi-zero`, and `upi-pending`.

## Phase 0: agree (December 25)

- [x] 0.1 Write the planning docs.
- [x] 0.1a Create the Expo SDK 58 project with pnpm.
- [ ] 0.2 User confirms or changes P1 to P6 in [Decisions](DECISIONS.md). They are used as defaults until then.
- [x] 0.3 User is registered with their Luma email (confirmed by the user on December 25).
- [x] 0.4 User gets a Sarvam API key. It is in `.env.local`.
- [ ] 0.5 User joins Discord and looks for judging criteria. Done when [Demo](DEMO.md) is updated.
- [x] 0.6 User says to start building. Step 1 was approved on December 25. Later steps need a new go-ahead.

## Phase 1: foundation (December 25 to 26)

- [x] 1.1 Create a public GitHub repo: https://github.com/sksingh2005/nudge.
- [x] 1.1a Replace Expo's example screens with the Nudge home and ticket screens. Unbuilt practice apps open a short "being built" screen.
- [ ] 1.2 Test Sarvam with one call each to Saaras, both 105B models, and Bulbul. Needs 0.4. Done when each **Test** item in [Sarvam](SARVAM.md) has a recorded result. Started on December 25: all four models answer. Still open are browser recordings, the full recipe schema, and the choice of voice.
- [ ] 1.3 Add design tokens and the Mukta font. Done when Hindi and English render at 360 px on the web and on an Android phone. Checked on the web at 360 px on December 25. The Android bundle builds, but nobody has opened it on a phone yet.
- [ ] 1.4 Write recipe types, schema, and validator. Done when each bad case in [Practice apps](PRACTICE_APPS.md) fails a test. Types exist for the bus app. The schema and validator are still open, and only generated recipes need them.
- [ ] 1.5 Write the session reducer and mistake checker. Needs 1.4. Done when choose, continue, back, and rewind pass tests. Built on December 25 for the wrong date, with passing tests.
- [ ] 1.6 Deploy the empty app with one test API route. Needs 1.1 and Q5. Done when the public link opens on a phone and the route answers.

## Phase 2: ticket booking, bus first (December 26)

- [ ] 2.1 Write the bus recipe with `plain` and the first three variations. Add `bus-seat` and `bus-moved` after phase 3. Needs 1.5. Done when tests finish every variation. `plain` and `bus-date` are built. `bus-name` and `bus-extra` are next.
- [ ] 2.2 Build home, goal, and practice screens with the practice bar. Needs 1.3. Done when they match [Design](DESIGN.md) at 360 px and at text size 200%.
- [ ] 2.3 Build the choose, date, seat, review, pin, and result steps. Needs 1.5. Done when the plain booking works on a phone and its movement matches [Design](DESIGN.md) beside a recording of a real bus app. Built for the web on December 25, without the PIN step. Not yet tried on a phone or beside a recording.
- [ ] 2.3a Check the December 26 search card on a phone. Confirm that both the date row and calendar select the January goal, Android Back closes just the sheet, and the microphone remains available. Web checks alone do not cover native behaviour.
- [ ] 2.4 Build the "what would have happened" and finish screens. Needs 2.3. Done when **Wapas chalein** keeps earlier correct choices. Built and checked on the web on December 25. Not yet tried on a phone.

## Phase 3: the companion (December 26 to 27)

- [ ] 3.1 Write the companion policy. Needs 1.5. Done when every row of the event and level tables in [Companion](COMPANION.md) has a passing test. Level 1 is built for the wrong date. The date step has two quiet hints and spoken confirmations. Levels 2 and 3 are open.
- [ ] 3.2 Build the companion strip and all six states. Needs 2.2. Done when each state can be opened and matches [Design](DESIGN.md). All are built, and all but Thinking were seen in Chrome on December 26.
- [ ] 3.3 Write the Hindi bus lines. Done when a Hindi speaker has read them aloud and approved them. Every bus screen has a Hindi and Marathi tour, answers to taps, corrections and quiet hints. Saaras heard all 232 recordings correctly on December 26. No Hindi or Marathi speaker has approved the new words yet.
- [ ] 3.4 Choose a voice and prepare bus audio with Bulbul. Needs 1.2 and 3.3. Done when every bus line has a file that plays on the web and Android. The wrong date is recorded in both languages and plays in Chrome. The user heard it in Expo Go on their phone on December 25. The user approved both voices that day.
- [ ] 3.5 Explain a wrong date aloud. Needs 3.1, 3.2, and 3.4. Done when speech starts within 1.5 seconds of the wrong tap on a phone, including the 1 second delay. In Chrome, speech starts 1.1 seconds after the wrong tap. Not yet measured on a phone.
- [ ] 3.6 Add stuck hints. Done when they never play over other audio. In headless Chrome, both date hints played with the fake microphone closed. The silent run sent zero questions. Real-device checks are still open.
- [ ] 3.7 Add spoken questions through `/api/ask` and `/api/speak`. Done when five Hindi questions get answers that are right for the current screen and at most two sentences, on Android and desktop Chrome. The routes pass with synthetic Hindi and Marathi speech, and the whole flow works in headless Chrome. Not yet tried on a phone or with a real voice. The companion answers directly. December 26 hands-free Chrome checks used synthetic speech and a fake microphone. Phone permission, real voices and background recovery on devices still need checking.
- [ ] 3.7a Add Prism intents to `/api/ask`. Needs 3.7. Done when 20 recorded Hindi sentences are tested, the result is written down, and every fraud sentence is caught. Built. Six such sentences were tested, three of them about fraud, all correct.
- [ ] 3.7b Review natural companion delivery on physical phones. The collaborator approved this focus after testing Hindi on iPhone Expo Go. Shorter prepared lines, bounded conversation across taps, reliable replay, streamed live speech and English recordings are built. See [voice plan](VOICE_PLAN.md). Done when real Hindi and Marathi conversations, repeat, stop, background recovery and failed-network fallback work on a phone and the new wording has been heard and approved. Simulator playback and synthetic API checks do not complete this task.
- [ ] 3.8 Add new wording for repeated mistakes. Done when a failed call still plays the prewritten line. The date step alternates local recordings without making a call.
- [x] 3.9 Add learner memory, level changes, and next-variation choice. A missed date brings `bus-date` next, including after a reload. Covered in `src/session/memory.test.ts`.
- [ ] 3.10 Add rate limits, input limits, and fallbacks. Needs 3.7 and 3.8. Done when a ready session works with the Sarvam key removed. Limits and fallbacks are built for questions. Task 3.8 is open.

**Check here:** give the bus app to one person who has not seen it. Fix what confuses them before continuing.

## Phase 4: train, UPI, and food (December 27)

- [ ] 4.0 Write the train recipe with its first two variations, reusing the bus screens. Add the bus or train choice. Needs 3.9. Done when tests finish every variation and a train ticket can be booked on a phone with the movement in [Design](DESIGN.md).
  - Built after the collaborator approved the train step. See [Train booking research](TRAIN_RESEARCH.md). The plain, wrong-date and waitlist scenarios finish in headless Chrome at 360 px. Hindi and Marathi plain bookings and the English bus checkout also passed there. The iOS bundle launched to Nudge onboarding. Phone booking and motion checks remain open.
- [ ] 4.1 Write the UPI recipe with its first three variations and add the number and request steps. Done when tests finish every variation and the movement matches [Design](DESIGN.md) on a phone. `upi-zero` and `upi-collect` are built and tested in Chrome. The shared payment flow now supports pending status and resumption from the lesson. Mobile, UPI ID, bank and balance lessons have a second round each. Checked in headless Chromium in Hindi, Marathi and English. The pending scenario is selectable on the confirmation screen. Phone verification remains.
- [ ] 4.1a Add mobile recharge and electricity bills inside Seekho Pay. Done when both lessons can be completed on a phone with their recorded guidance, including a wrong choice and a correction.
  - Both lessons and their Hindi, Marathi and English recordings are built. Automated checks cover correction, totals and checkout context. Phone testing is open.
- [ ] 4.1b Add online shopping practice. Done when the learner can find the saree, inspect its details, fix a checkout mistake, and place a pretend order using either cash on delivery or Seekho Pay on a phone.
  - Both checkouts passed at 360 px in Chromium with the live endpoints blocked and bundled audio loading. The tests cover wrong quantities and correction. Phone testing is open.
- [x] 4.2 Check PIN safety. Done when the PIN is absent from storage, logs, session state, and network requests.
- [ ] 4.3 Write the food recipe. Needs 4.1. Done when tests finish every variation and the movement matches [Design](DESIGN.md) on a phone.
- [ ] 4.4 Write lines and prepare audio for train, UPI, and food. Needs 3.4. Done when a Hindi speaker approves them. Hindi, Marathi and English recordings are generated for the five UPI lessons. Speaker review is still open.
  - Train lines are recorded in Hindi, Marathi and English. A browser run played the train recordings with the online companion endpoints blocked. Listening review by a Hindi speaker is pending.

## Phase 5: "Kuch aur seekhna hai?" (December 28)

- [ ] 5.1 Build `/api/recipe` with validation and one repair. Needs 1.2 and 1.4. Done when an invalid recipe is repaired once, then declined. Built for matching a request to a ready lesson and for cab fares. Full recipe generation is not built.
- [ ] 5.2 Build the voice request, confirmation, and waiting screens. Needs 3.7. Done when a spoken task opens a practice app on a phone. Home now offers a voice request, transcription confirmation and generation. The phone check remains.
- [x] 5.3 Try gas booking, recharge, electricity bill, cab, and doctor appointment. Done when at least four of five can be finished, and the result is written down. On December 28, [automated booking tests](../src/session/bookings.test.ts) reached the receipt for all five through the practice reducer and checked simulated payment amounts. Separate tests cover the cash refill. Recorded Hindi, Marathi and English requests for the two new tasks each returned the intended lesson through the live API. Phone testing remains under 5.2.
- [ ] 5.4 Try an unsupported and a harmful request. Done when both are declined politely.

## Phase 6: second language (December 28 to 29)

- [ ] 6.1 Translate the bus and UPI lines into Marathi with Sarvam Translate. Needs 3.3 and 4.4. Done when a Marathi speaker approves them.
- [ ] 6.2 Prepare Marathi audio, and make live answers use the chosen language. Needs 6.1. Done when a full bus session works in Marathi.
- [ ] 6.3 Finish the eight preview languages added on December 29: Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati, Punjabi and Odia. Done when a native speaker approves each one. Each has local screen text and 23 recordings, and a synthetic spoken question passed. No native speaker has reviewed them.

## Phase 7: real people (December 28 to 29)

- [ ] 7.1 Watch two or three parents use the app without helping them. Done when notes say where each person stopped and what they said. Two people have tried it with help at the start, as described in [Submission](SUBMISSION.md#who-has-tried-it). An unaided try is still open.
- [ ] 7.2 Fix the three biggest problems. Done when each has been retried.
- [ ] 7.2a Test the microphone and audio on an iPhone in Safari. Done when one spoken question is answered, or the limit is written in the README.
- [ ] 7.3 Check text at 200%, reduced motion, captions, and contrast. Done when every rule under Accessibility in [Design](DESIGN.md) passes.

## Phase 8: submit (December 29)

- [x] 8.1 Choose the name: Nudge.
- [ ] 8.2 Add the 1-minute demo path and English captions. Built at `/demo`. Done when a new person reaches the first correction within 60 seconds. A timed first-time user test is still pending.
- [ ] 8.3 Finish the README. A first version exists. It needs setup, Sarvam use, limits, and honest test results. Done when a new person can run the project from it. On December 29 the lesson list, voice request and Sarvam use were matched to the code. Nobody new has tried the setup steps.
- [ ] 8.4 Record the video from [Demo](DEMO.md). Done when it is uploaded and opens without sign-in. A 2:33 video from December 26 is live and opens without sign-in. It predates most lessons and languages. Decide whether to record the newer plan.
- [ ] 8.5 Test the live link on Android, iPhone, and laptop, and check remaining Sarvam credits. Done when the demo path works on all three.
- [ ] 8.6 Submit before 12 AM IST on December 30, when the [FAQ](https://www.sarvam.ai/year-end-hackathon/faq) says the hackathon ends. Use the instructions on Discord and the draft in [Submission](SUBMISSION.md). Done when a confirmation is received.

## Every day

- [ ] Commit and push working changes.
- [ ] Send a progress update with the registered email.
- [ ] Post one short clip with the event tags.
