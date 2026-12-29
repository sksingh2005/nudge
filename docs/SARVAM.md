# Sarvam products

Facts below come from the Sarvam docs on 2026-12-25. Items marked **Test** still need a live check. Run every live check with `node --env-file=.env.local scripts/test-sarvam.mjs`.

## Live results, December 25

These are single calls from one laptop, not benchmarks.

| Call | Result |
|---|---|
| Bulbul, four voices, one 90-character line | Works, 1.0 to 1.2 seconds |
| Saaras on a Bulbul MP3 | Works, 0.4 seconds. The words matched, with English in Latin script |
| `sarvam-105b-conversations`, short answer | Works, 0.4 seconds |
| `sarvam-105b`, reasoning `"none"`, short answer | Works, 0.3 seconds |
| `sarvam-105b`, default reasoning, short answer | Works, 2.0 seconds, 986 tokens |
| `sarvam-105b`, strict JSON with a union of three step kinds | Works, 0.7 seconds |
| Prism, eight things a learner might say | All eight correct, 0.3 seconds, top probability 0.82 to 0.97 |
| Sarvam Translate and Mayura, Marathi and Tamil | Both work, 1.5 to 1.7 seconds |

- Send `reasoning_effort: "none"` to turn reasoning off. The docs say `null`, but `null` still produced reasoning tokens.
- Model replies mixed English into dates and sometimes used the informal "करो". The prompt must ask for "aap" verb forms and Hindi dates, and we must check the replies.
- Clean synthetic speech is easy to recognise. Real voices in a noisy room are not tested.

## Spoken questions, December 26

`/api/ask` was tested with 21 questions spoken by Bulbul, 17 in Hindi and 4 in Marathi, on one laptop. Clean synthetic speech is easier than a real voice.

- All 21 were understood as intended, including three about real fraud. Twenty got the expected reply, and one answer was refused and replaced by the hint.
- Answers took 0.3 to 0.7 seconds, and their speech another 0.8 to 0.9.
- In an earlier run, the model said "all is well" while the date was wrong, and gave a weekday that did not match its date. Code now refuses both.

A December 26 check used eleven synthetic questions across four Hindi and Marathi conversations, including worries and the wrong Saturday. Prism initially missed “और उसके बाद?” so short follow-ups now have a code check after the fraud check. All eleven returned answers on the next run. Some phrasing still sounded formal. No real person or noisy room was tested.

## Where each product is used

| Product | Model | Job |
|---|---|---|
| Saaras | `saaras:v4` | Hears the learner's questions and task requests |
| Sarvam-105B | `sarvam-105b` | Matches a voice request to a lesson and proposes fictional cab fares |
| Sarvam-105B Conversations | `sarvam-105b-conversations` | Answers questions and gives short reactions to ordinary taps |
| Bulbul | `bulbul:v4-flash` | Speaks every companion line |
| Sarvam Prism | `sarvam-prism` | Decides what the learner means when they speak |
| Sarvam Translate | `sarvam-translate:v1` | Drafts translations while we build. The app does not call it |
| Dictate | `/v2/dictate` | Hears the optional food delivery note |
| Document AI | Extract | Read the fictional electricity bill while we built the lesson |

The three chat and decision models run on Sarvam Token Factory.

All calls send the header `api-subscription-key`. The key is in `SARVAM_API_KEY` in `.env.local`. Never name it `EXPO_PUBLIC_SARVAM_API_KEY`, because Expo puts every `EXPO_PUBLIC_` value inside the app.

For the live link, add `SARVAM_API_KEY` in Vercel under Settings, Environment Variables, and mark it **Sensitive**. After a key change, deploy again. The microphone needs it. Without it, the companion gives its recorded hints.

## Saaras: speech to text

`POST https://api.sarvam.ai/speech-to-text`, multipart form.

| Field | Our value |
|---|---|
| `file` | The recording |
| `model` | `saaras:v4` |
| `mode` | `transcribe`, so that the learner sees their question in their own script |
| `language_code` | The learner's language, such as `hi-IN` |

The response has `transcript` and `language_code`. The limit is 30 seconds for each request. We drop quiet clips locally at 24 seconds. Allow an ongoing question to continue to 28 seconds. After speech, a pause of about 1.3 seconds ends the turn.

- Opus inside WebM from Chrome works. Send the file without a type: Saaras returns 400 for `audio/webm;codecs=opus`, the type that Chrome gives.
- Quiet and background noise return an empty transcript. A file of pure zeros returned a word that nobody said.
- **Test:** recordings from `expo-audio` on Android, iPhone, and Safari.

## Sarvam-105B: reasoning

`POST https://api.sarvam.ai/v2/chat/completions`, JSON.

`/api/recipe` sends a small strict schema with a task name and fares, `reasoning_effort: "none"` and `max_tokens: 140`. See `planLesson` in [sarvam.ts](../src/server/sarvam.ts).

The settings below are for full generated recipes, which are planned and not built:

```json
{
	"model": "sarvam-105b",
	"messages": [],
	"max_tokens": 4096,
	"response_format": {
		"type": "json_schema",
		"json_schema": { "name": "recipe", "strict": true, "schema": {} }
	}
}
```

- Reasoning is on at `low` by default, and its tokens count towards `max_tokens`. If `finish_reason` is `length`, the JSON is incomplete.
- The lowest plan caps `max_tokens` at 4096.
- The reply is a JSON string in `choices[0].message.content`. Parse it, then validate it.
- **Test:** whether a full recipe fits in 4096 tokens. If not, set `reasoning_effort` to `"none"` or generate the steps and variations in two calls.
- Strict mode accepted a union of three step kinds. **Test** the full recipe schema.

For answers and explanations, use `sarvam-105b-conversations`. It has no reasoning step and a 32K context. Its speed was close to `sarvam-105b` with reasoning off, so choose by the quality of the Hindi.

## Recorded Hindi checks, December 30

Run `node --env-file=.env.local scripts/check-prism.mjs` to repeat the [20 synthetic cases](../scripts/check-prism.mjs). This uses live credits. Bulbul recorded the Hindi sentences, Saaras transcribed the audio and Prism classified each transcript directly, before any local command or fraud checks. The recordings stay in the ignored `.sarvam-test/prism` folder.

| Expected intent | Matched |
| --- | --- |
| Screen question | 5/5 |
| Repeat | 3/3 |
| Stop | 3/3 |
| New task | 3/3 |
| Report of real fraud | 6/6 |

All 20 matched on this run. The six fraud reports were fictional. This check covers these examples only.

In desktop Chrome, the first five recordings also went through the deployed `/api/ask` route with the Hindi bus date screen set to Wednesday, 30 December. The replies covered the Saturday, 2 January goal, changing the date, searching for buses, the Rampur destination and simulated money. All five fit the screen and used one or two sentences. Repeat and stop returned the expected commands in Hindi and Marathi. These were audio uploads from Chrome, separate from microphone and playback checks.

## Prism: what the learner means

`POST https://api.sarvam.ai/v2/systemone`, JSON.

```json
{
	"model": "sarvam-prism",
	"state": "An older learner is using a pretend payment app for practice. They said: ...",
	"questions": {
		"intent": {
			"type": "choice",
			"instructions": "What does the learner mean?",
			"criteria": { "question": "...", "repeat": "...", "newTask": "...", "stop": "...", "realFraud": "...", "unclear": "..." }
		}
	}
}
```

- The full descriptions are in `scripts/test-sarvam.mjs`.
- Read `answers.intent.choice` and `answers.intent.probabilities[choice]`. The `confidence` field is a different number.
- Do not send `temperature`, `max_tokens`, or `stream`.
- If the top probability is under 0.6, treat the intent as `unclear`. The number 0.6 is a starting guess. Adjust it with real recordings.
- Eight typed sentences are a small test. **Test** with real transcripts.
- Prism never decides whether a tap is a mistake.

## Sarvam Translate: the second language

`POST https://api.sarvam.ai/translate`, JSON, with `input`, `source_language_code`, `target_language_code`, `model`, and `mode: "formal"`. The limit is 2,000 characters.

- Use it for prewritten lines and generated recipes. It is too slow for live answers, so ask Sarvam-105B to answer in the learner's language.
- On our test line it kept the meaning better than `mayura:v1`. Mayura changed "we have to go" to "we are going", and its Tamil "we" left out the listener.
- A native speaker must approve every translated line before it ships.

## Bulbul: text to speech

`POST https://api.sarvam.ai/text-to-speech`, JSON.

```json
{
	"model": "bulbul:v4-flash",
	"text": "आपने 27 तारीख चुनी है।",
	"language_code": "hi-IN",
	"speaker": "roopa_hi_companion",
	"pace": 1.0,
	"pitch": 0,
	"loudness": 1.0,
	"speech_sample_rate": 24000,
	"enable_preprocessing": true,
	"output_audio_codec": "mp3"
}
```

- The response has an `audios` array of base64 strings.
- Always send `model`. The default is still `bulbul:v3`.
- The docs say to write each language in its own script.
- `enable_preprocessing` reads numbers, dates, and rupees correctly.
- An unknown `speaker` returns 400 with the valid list.
- On December 26 we checked the [v4 Flash guidance](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/best-practices). Use persona speaker IDs, punctuation and short clauses. No SSML. Both live speech and recordings now use the same 24 kHz, pace 1.0, pitch 0 and loudness 1 settings in `src/audio/spoken.ts`. Questions no longer change the pace. Official temperature guidance conflicts with the Pipecat guide, so the parameter is omitted. The manifest includes the settings so changed delivery is recorded again.
- The companion speaks Hindi as `roopa_hi_companion` and Marathi as `ishita_mr_conversational`. Bulbul v4 Flash lists no Marathi Roopa. The user approved both voices by ear on December 25.
- `pnpm make-audio` records every line in `src/recipe/`, and skips lines that have not changed. The first ten lines were 636 characters, about ₹1.27. The goal line, spoken on **Start**, came after. Saaras heard the right words in all ten on December 25, apart from small differences in spelling and two Marathi word endings.
- **Test by ear:** `roopa_hi_companion`, `ritu_hi_customer_warm`, `simran_enhi_customer`, and `shubh_hi_customer`. Choose one that a parent finds warm and clear.

## Limits and cost

### Companion streaming check, December 26

`node --env-file=.env.local scripts/test-sarvam.mjs --voice-flow` ran one two-question synthetic conversation per language and transcribed each generated answer. Hindi, Marathi and English passed. Time for both answer calls together was 850 / 868 / 448 ms; time from requesting TTS to first received audio bytes was 241 / 331 / 211 ms respectively. These are single laptop calls, not a benchmark or device playback measurements. No real learner, hesitant speech, noise or interruption was tested.

The first revision used live 24 kHz MP3 and prepared REST audio at 44.1 kHz; this mismatch has now been removed, with both at 24 kHz. English now uses `aparna_en_companion`. Its first preparation sent 6,497 characters for 116 clips. Shorter teaching lines then sent another 3,319 characters across all languages; that revision had 327 clips, 109 per language. Unchanged Hindi and Marathi recordings were reused. The new wording and English voice still need human listening approval. See [voice plan](VOICE_PLAN.md).

| Product | Requests per minute, pay as you go | Price before GST |
|---|---|---|
| Saaras | 150 | ₹0.49 per minute of audio |
| Bulbul v4 Flash | 150 | ₹2 per 1,000 characters |
| Prism | Not checked | ₹4 per million input tokens |
| Translate | 60 | ₹2 per 1,000 characters |
| Sarvam-105B models | 60 | ₹10 per million input tokens, ₹25 per million output tokens |

The 105B price is introductory until the end of 2026. The Saaras price is the general speech-to-text price and does not name `saaras:v4`.

**Estimate for one session with three spoken questions:** 30 seconds of audio costs ₹0.25, 450 spoken characters cost ₹0.90, and the model costs under ₹0.10. The total is about ₹1.25. A new account gets ₹100 in credits, which covers about 80 such sessions. Prepared audio adds no cost for each session. The estimate leaves out reworded explanations and generated recipes.

## Errors

| Status | Meaning | What to do |
|---|---|---|
| 402 | No credits | Use fallbacks. Tell the team |
| 403 | Bad key | Tell the team. Do not retry |
| 429 | Rate limit | Retry once after a short wait, then use the fallback |
| 502, 503 | Service busy | Same as 429 |

## Sources

- [Models](https://docs.sarvam.ai/api/getting-started/models)
- [Saaras](https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras)
- [Chat completions](https://docs.sarvam.ai/api/token-factory/chat-completions)
- [Prism decisions](https://docs.sarvam.ai/api-reference/decisions/systemone)
- [Translate](https://docs.sarvam.ai/api-reference/text/translate-text)
- [Text to speech](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api) and [voice guidance](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/best-practices)
- [Rate limits](https://docs.sarvam.ai/api/getting-started/ratelimits) and [pricing](https://docs.sarvam.ai/api/getting-started/pricing)

## Continuous delivery revision

After the collaborator reported persistent robotic delivery and changing tone on a physical iPhone, replaced separate thought recordings with 210 whole-utterance recordings, 70 per language. Sent 23,729 characters to regenerate the complete set. Pace, sample rate, pitch and loudness now match between prepared and live speech. Two Hindi comparison samples use identical text/settings with Roopa and Aparna; the collaborator chose A, retaining Roopa for Hindi. Do not claim consistent human delivery until another listening review.

## Responsive-action check

`node --env-file=.env.local scripts/test-sarvam.mjs --responsive` checked a synthetic completed bus choice and a follow-up button question in Hindi, Marathi and English. The latest guide responses took 757 / 206 / 209 ms in one laptop run. The real Metro `/api/guide` route also returned a signed Hindi action response. These are model/route checks, not physical iPhone conversation tests. No user question was fabricated in the response.

## December 27 — Bill preparation and delivery notes

Run `node --env-file=.env.local scripts/prepare-bill.mjs` to regenerate the local practice bill. Document AI Extract read Kiran Power, consumer 81, December, ₹640 and 31 December from the synthetic PNG. Sarvam Translate supplied the three printed field labels in Hindi and Marathi. Review generated changes before publishing. Neither service is needed while practising the bill.

The food address screen routes an explicit recording to `/v2/dictate` through the existing guarded ask route. Only the matched practice choice comes back. No raw note enters conversation history. On December 27, Bulbul recordings of both offered lines matched through Dictate in all three languages. This was a synthetic check, not a microphone or learner test.

## December 29 language previews

Sarvam Translate and Sarvam 105B prepared the seven new catalogs. Keep the optional address and the separators for highlighted controls outside translated text. Check placeholders, digits and currency against the source. Review ambiguous words in context, especially train and coach.

Each new language has a Bulbul persona in [profiles](../src/i18n/profiles.ts). Run pnpm make-audio for the bundled subset. The clip route renders the other known lesson lines on demand. On December 29 a synthetic question asking whether a bus date could still be changed returned a spoken answer through the ask and speak handlers for each new language. Earlier free-form probes included a rejected Punjabi reply and an unverified Malayalam date. Keep script and date validation enabled. Check natural delivery and open-ended follow-ups with speakers before claiming full coverage.

## Odia

Use or-IN for the interface, dates and Saaras v4 realtime. Keep od-IN for Bulbul and recorded questions. Two synthetic questions went through the local ask and speak handlers with live Sarvam calls. One asked if the date could still change. The other asked which day to travel. The reply identified the Saturday goal and the selected Sunday. Native-speaker review is pending.
