# Natural companion voice

## Chrome recovery check, December 30

On the English bus date screen in desktop Chrome, the test used a silent simulated microphone and forced the live guidance route to return HTTP 503. The prepared introduction played. Headless Chrome kept the page visible when another tab opened, so the test simulated the hidden and visible page events directly.

- Hiding the page paused the recording and ended all microphone tracks. Returning opened one track and restored listening. **Hear it again** played the same introduction with only one player active.
- In a second run, **Mute** stopped playback and closed the microphone. After the same visibility cycle, **Unmute** was still available and no microphone tracks were live.

Physical phone backgrounding, real Hindi and Marathi conversations and approval of the revised delivery remain under [checklist item 3.7b](CHECKLIST.md).

## Current behaviour, December 26

The earlier turn-recovery notes below describe previous builds. Android, the web app and custom iOS builds can send live audio to Saaras. Expo Go lacks the iOS module and keeps **Let me speak** on iPhone. Apple autolinking finds the module on Windows. Compilation, speaker routing, echo rejection and actual interruption still need a physical iPhone and an iOS build.

### Run the live path

The Vercel build sets `EXPO_PUBLIC_VOICE_RELAY=wss://codinzhub.com/nudge-voice` for the web export. Only the endpoint is public. The relay and Vercel API need the same server-side key to verify final transcripts. The relay has a dedicated systemd service enabled for boot. The initial transient instance continues until reboot.

1. Run `pnpm voice:relay` with the same server-side `SARVAM_API_KEY` as the Expo API. The relay binds to 127.0.0.1 on port 8787. Run `pnpm web` alongside it. Localhost on port 8081 selects the local relay automatically.
2. For a device or hosted client, put the relay behind a secure WebSocket reverse proxy. Preserve the language path (`/hi`, `/mr`, `/en`, `/ta`, `/te`, `/bn`, `/kn`, `/ml`, `/gu`, `/pa`, `/or`). The relay maps Odia (`/or`) to `or-IN` for Saaras v4 realtime. Set `VOICE_ORIGIN` on the relay to the exact allowed browser origin and set `EXPO_PUBLIC_VOICE_RELAY` to the wss URL without a trailing slash before bundling. Only the URL is public. The relay is a separate long-running service. The Expo web export alone does not host it. The loopback relay has a process-wide budget. Add access controls at the proxy before public exposure.
3. Rebuild the native iOS app to include the local NudgeVoice module. It requests system voice processing and speaker output. When the relay is absent the module can still use local interruption and the recorded-question endpoint. If capture fails to start, use the original recorder and button.
4. On Android, React Native sets Origin from the socket URL. Set the same `EXPO_PUBLIC_VOICE_RELAY` on the relay process or include the relay's HTTPS origin in `VOICE_ORIGIN` alongside the web origin, separated by commas. For a USB debugging session, run `adb reverse tcp:8787 tcp:8787` and start Metro with `EXPO_PUBLIC_VOICE_RELAY=ws://127.0.0.1:8787` in the client environment. The phone's loopback address needs that forwarding rule to reach the laptop. Restart Metro after changing the URL.

Android uses Expo's microphone stream with mono 16 kHz signed 16-bit samples. If no relay is configured, the original recorder handles questions. If startup fails, the sample rate changes at startup or no usable frame arrives within 1.5 seconds of opening, release the stream and switch to the recorder for this practice session. The stream uses Android's MIC source. Test echo and interruption on speaker as well as headphones. Verify that the practice PIN screen, mute and backgrounding turn off capture, and disconnect the relay during a question to test the WAV fallback.

The meter holds about a second of mono PCM locally until speech or **Done**. The relay forwards audio to [Saaras realtime](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/realtime-streaming) with manual endpoints. Interim words stay on the device after receipt. The relay signs the final text and language for 15 seconds. The existing ask route checks the signature before using the transcript. If the socket fails or the final takes over 2.2 seconds, the same audio goes through the usual clip route. This may incur a second transcription charge. Stop and navigation cancel pending work.

A synthetic English question sent at real-time speed through the local relay produced partial and final transcripts and reached the exported ask route. This tests the network path only.

On December 27, a synthetic English bus question passed through the Android adapter and live client in 100 ms PCM frames with the Android origin header. Saaras returned 13 partials and a signed final transcript matching the question. The test used Node and a simulated microphone. It did not exercise a real Android audio device.

On a tour, ask “which one?” during the second highlight. Check that the answer refers to that item. Ask to hear it again, then say “let me try myself”. Check that automatic speech and the mic stay off across screens, corrections remain visible, and **Get help** brings listening back. Repeat in Hindi and Marathi. Try near a television, with a quiet voice and with a pause mid-question.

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

**What learners liked about the voice**

By December 29, [six people had tried Nudge](SUBMISSION.md#who-has-tried-it). We watched the first two follow the spoken steps in Hindi. Maa told us her four friends got started on their own after she introduced Nudge. They liked hearing a voice at each step and being able to ask questions whenever they got stuck.

**Next voice checks**

Review the new wording and English voice by ear, test phone microphones in quiet and noisy settings, and check progressive playback in the browser. Then test realtime transcription and spoken interruption.

Continuous-delivery validation: 311 tests passed across six suites (fewer asset cases because 327 separate clips became 210 whole utterances); typecheck and iOS smoke passed. No behavioural tests were removed. The new profile is shared by all languages. The collaborator chose A, Roopa, in the listening comparison. The revised app still needs a physical-phone naturalness review.

Responsive revision checks: 318 tests across seven suites and typecheck passed; web export passed; iOS smoke reported success but its screenshot still showed loading under the existing microphone explanation, so it does not establish a completed conversational flow. Synthetic action/follow-up checks passed in all three languages. The collaborator must test the reactive dialogue on the physical iPhone.

## Turn-recovery revision

The collaborator reported repeated completed instructions, lost replies and lag on the physical iPhone. Suppress repeated correct selections and return narration for completed steps. Include explicit completed earlier selections and distinguish learner taps from app defaults in server facts. Keep six real question exchanges across taps and ordinary mute, clearing on new attempt/language/name change or a spoken stop. Failed/invalid answers show a retry caption and reopen listening instead of replaying the screen hint or auto-muting. The request budget is 12 seconds. Done explicitly submits a short reply even if metering missed it. Opening is shown separately from actual recording. A labelled Let me speak control cancels speech/network work and opens the microphone; consuming that request must not suppress later screen guidance. Automatic mistake explanations wait while listening. This remains half-duplex; automatic voice barge-in and real noisy-room microphone reliability are not claimed.

PR review follow-up: replay stays visible during active speech and listening. Automatic guidance generation and playback have a separate server-signed allowance, preserving question capacity even after failed reactions. Validation: 325 tests across eight suites, Expo typecheck, production web export and local iOS smoke passed. The smoke screenshot shows replay and interruption controls together during speech. Both GET and legacy POST playback are covered by route-level allowance tests. No new physical-phone microphone or naturalness result is claimed.

Turn-recovery validation: 320 unit tests across seven suites and typecheck passed, and web export succeeded. The initial tunnel iOS smoke was inconclusive; a local retry reported a successful runtime/error window. Attempts to exercise the interrupt control could not reach it because the simulator was still in its initial/loading screen, so physical interaction and microphone reliability remain unverified. Do not present the new control as automatic voice barge-in.
