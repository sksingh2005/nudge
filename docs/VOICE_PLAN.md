# Natural companion voice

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

- Shortened the initial date/calendar/bus/seat/review tours and window-seat response in all three languages. Regenerated the changed recordings. The current set has 327 prepared clips, including English, with no dynamic dates baked into audio.
- Live synthetic two-question conversations and speech round-trips passed in Hindi, Marathi and English. Exact measurements are in [Sarvam](SARVAM.md).
- The actual Metro speech route returned streaming MP3 successfully. A direct native player test in iOS Expo Go on the simulator completed without an error; its first `playing` event was 1,718 ms after requesting one short Hindi reply. This measures one simulator run, not a physical phone or complete question-to-answer latency.
- iOS smoke passed on `/practice/bus/date`, with an answering runtime and no reported errors in its five-second window. The screenshot showed the practice screen with the first-launch microphone explanation still open; it does not establish real microphone operation.
- Web production export passed. Unit tests cover stream forwarding, signature rejection, old POST compatibility, conversational message context, native cancellation, stale playback events, cached replay and stalled-player recovery, alongside the existing practice and recording checks.

Still open: listening review of the new wording/English voice, physical-device microphone and background/noise tests, browser progressive-playback testing, realtime transcription and spoken interruption. No parent study or claim of human-level naturalness has been made.
