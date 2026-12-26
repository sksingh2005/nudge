# Natural companion voice

## Responsive conversation revision

After the next physical-iPhone test, the collaborator said the voice is better but the conversation still sounds scripted. Add optional brief live reactions to ordinary code-selected screen guidance and choices, with a 900 ms deadline before falling back to prepared speech. Corrections and unavailable choices stay on their code-selected recordings. The server accepts only known recording identifiers for the current screen, rebuilds the screen facts and checks generated answers. It never decides whether a tap is a mistake. Pass the last issued companion line (known clip or signed answer) alongside real question history so follow-ups refer to what was just said. Do not invent user speech for action responses or display “you asked” for them. Voice identity and audio settings stay unchanged. Physical-device conversational review remains required.

## Second iPhone listening review

The collaborator reported that the first revision still sounds robotic and changes tone/person between lines. This report supersedes any implication that passing synthetic checks establishes naturalness. The next revision synthesizes each prepared explanation as one continuous utterance, using the same 24 kHz, pace 1.0, pitch 0 and loudness 1 profile as live replies. Recipe separators remain editing boundaries, not separate audio requests. Show the complete caption in the existing bounded scroll area; do not invent word timings. Regenerate all recordings together and do not leave a mixed old/new set running. Keep one speaker per language. Provide Roopa and Aparna Hindi samples for the collaborator's listening preference before replacing the selected speaker.

Research: [Bulbul best practices](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/best-practices) supports natural punctuation, complete sentences and speaker auditions. Its temperature guidance conflicts with the [Pipecat production guide](https://docs.sarvam.ai/api/integration/pipecat-production-guide), which says v4 Flash ignores temperature. Remove the parameter rather than claiming it will control consistency. Sample-rate and pace changes are confounding differences, not proof of a changed speaker. Regenerate and test; human listening remains required.

The collaborator approved this work after testing Hindi in Expo Go on an iPhone. Work on `codex/natural-companion-voice`; do not merge or deploy production without their instruction.

## Goal

The companion should follow a conversation while the learner uses the practice app, speak in ordinary respectful language, and let the learner take their time. Improve the shared flow for Hindi, Marathi and English. Code remains the authority for screen facts and mistakes. Sarvam remains the only runtime speech and language provider.

## Implementation order

1. Preserve the last three exchanges across taps and screens within an attempt. Clear them on a new attempt, language/name change, mute or stop. Replay the actual last spoken answer, including after an interrupted turn.
2. Give Sarvam the bounded conversation as separate user/assistant messages, with current server-rebuilt screen facts taking precedence. Replace the restrictive 20-word instruction with one or two complete, short spoken sentences.
3. Stream Bulbul audio through the server to the native player. Keep text and signatures in request headers, not URLs. On browsers that cannot progressively play MP3, retain complete-file playback. Keep the existing POST speech route for older clients.
4. Use natural sentence pauses and remove unnecessary client waiting. Keep the existing conservative speech-end detection until real hesitant speech has been measured; speeding it up blindly can cut someone off.
5. Check the same questions and follow-ups in every language, run unit tests, typecheck and an iOS smoke check. Record measured results and outstanding physical-device checks honestly.

## Follow-up requiring a proven audio prototype

Spoken interruption needs simultaneous microphone and speaker audio with echo handling. The current half-duplex fallback must remain available. Do not claim barge-in or realtime transcription is implemented merely because TTS is streamed. Prototype raw microphone capture and a server relay separately before replacing the working recorder.

## Validation

Try a worry, a concrete next action, “why?”, a tap followed by a related question, repeat, stop, silence, a network failure, background/foreground and a wrong date. Verify that outdated responses cannot play after navigation, and that the ready app still works with no key. Synthetic API checks do not establish naturalness or constitute a parent test.

Baseline: 314 tests passed in four suites before implementation. The local key is configured; its value was not printed. The system pnpm shim was broken, so checks use the project's exact pnpm version through npx. Node needs `NODE_EXTRA_CA_CERTS=/etc/ssl/cert.pem` for the local certificate chain; TLS verification stays enabled.

## Implemented and checked

- Shortened the initial date/calendar/bus/seat/review tours and window-seat response in all three languages. Regenerated the changed recordings. The first revision had 327 prepared clips, including English, with no dynamic dates baked into audio.
- Live synthetic two-question conversations and speech round-trips passed in Hindi, Marathi and English. Exact measurements are in [Sarvam](SARVAM.md).
- The actual Metro speech route returned streaming MP3 successfully. A direct native player test in iOS Expo Go on the simulator completed without an error; its first `playing` event was 1,718 ms after requesting one short Hindi reply. This measures one simulator run, not a physical phone or complete question-to-answer latency.
- iOS smoke passed on `/practice/bus/date`, with an answering runtime and no reported errors in its five-second window. The screenshot showed the practice screen with the first-launch microphone explanation still open; it does not establish real microphone operation.
- Web production export passed. Unit tests cover stream forwarding, signature rejection, old POST compatibility, conversational message context, native cancellation, stale playback events, cached replay and stalled-player recovery, alongside the existing practice and recording checks.

Still open: listening review of the new wording/English voice, physical-device microphone and background/noise tests, browser progressive-playback testing, realtime transcription and spoken interruption. No parent study or claim of human-level naturalness has been made.

Continuous-delivery validation: 311 tests passed across six suites (fewer asset cases because 327 separate clips became 210 whole utterances); typecheck and iOS smoke passed. No behavioural tests were removed. The new profile is shared by all languages. The collaborator chose A, Roopa, in the listening comparison. The revised app still needs a physical-phone naturalness review.

Responsive revision checks: 318 tests across seven suites and typecheck passed; web export passed; iOS smoke reported success but its screenshot still showed loading under the existing microphone explanation, so it does not establish a completed conversational flow. Synthetic action/follow-up checks passed in all three languages. The collaborator must test the reactive dialogue on the physical iPhone.

## Turn-recovery revision

The collaborator reported repeated completed instructions, lost replies and lag on the physical iPhone. Suppress repeated correct selections and return narration for completed steps. Include explicit completed earlier selections and distinguish learner taps from app defaults in server facts. Keep six real question exchanges across taps and ordinary mute, clearing on new attempt/language/name change or a spoken stop. Failed/invalid answers show a retry caption and reopen listening instead of replaying the screen hint or auto-muting. The request budget is 12 seconds. Done explicitly submits a short reply even if metering missed it. Opening is shown separately from actual recording. A labelled Let me speak control cancels speech/network work and opens the microphone; consuming that request must not suppress later screen guidance. Automatic mistake explanations wait while listening. This remains half-duplex; automatic voice barge-in and real noisy-room microphone reliability are not claimed.

PR review follow-up: replay stays visible during active speech and listening. Automatic guidance generation and playback have a separate server-signed allowance, preserving question capacity even after failed reactions. Validation: 325 tests across eight suites, Expo typecheck, production web export and local iOS smoke passed. The smoke screenshot shows replay and interruption controls together during speech. Both GET and legacy POST playback are covered by route-level allowance tests. No new physical-phone microphone or naturalness result is claimed.

Turn-recovery validation: 320 unit tests across seven suites and typecheck passed, and web export succeeded. The initial tunnel iOS smoke was inconclusive; a local retry reported a successful runtime/error window. Attempts to exercise the interrupt control could not reach it because the simulator was still in its initial/loading screen, so physical interaction and microphone reliability remain unverified. Do not present the new control as automatic voice barge-in.
