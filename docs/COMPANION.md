# The companion

This doc defines when the companion speaks, what it says, and how it steps back.

## Character

The companion is a patient grown-up child sitting beside the learner. It has time, and it does not take the phone away.

- It calls the learner Maa or Papa if they chose that at first launch. Otherwise it only says "aap".
- It says "aap", never "tum" or "tu".
- It does not claim to be the learner's real child, and it says it is an AI if asked.
- Its Hindi avoids first-person verbs that show gender. Write "Chaliye, saath mein dekhte hain", not "Main samjhaati hoon".
- It avoids guessing the learner's gender. "Aapne 27 tareekh chuni hai" works for everyone.

## When it speaks

| Event | How code detects it | What the companion does |
|---|---|---|
| Start | The learner taps **Start** | Begins the booking together, shows where to look, and says what the goal is |
| A new screen | The learner arrives for the first time | Gives a short tour: what this page is for, what each part shows, what to tap |
| Back on a screen | The learner returns, or practises again | One short line. If a choice is still there, it says so |
| A choice with no wrong answer | The learner taps a bus or a seat | Says something true about that very choice, then names the next button |
| Something taken | The learner taps a full bus or seat | Says why it cannot be chosen, and that they did nothing wrong |
| Variation note | The learner enters or leaves a step that has a note | Says the note at every level |
| Mistake | A choice breaks the goal | Follows the support level below |
| Right date | A date matches the goal, including after an explanation | Confirms Saturday and names **बसें खोजिए** or **बस शोधा** |
| Self-correction | The learner replaces a wrong choice before the companion speaks | Acknowledges the change and names the next button |
| Stuck | 20 quiet seconds, or 10 for the first hint after repeated attempts | Gives a hint about where to look |
| Still stuck | 20 more seconds of the same | Highlights the correct control and says why |
| Speech pace | The learner asks for slower or normal speech | Repeats the current thought at the requested speed, then keeps that speed for this practice |
| Question | The learner speaks while the strip says it is listening | Answers about the current screen |
| Review with a mistake | The learner reaches the review with a wrong date | Asks for one more look and rings **बदलिए** beside the date |
| Finish | The goal is met | Names one specific thing the learner did well, and what to check on a real ticket |

The first plain opening explains that today is already selected. Replacing that default is a normal choice. A self-correction requires an earlier learner tap. On the first calendar opening, suggest checking the month and using the arrow. For later openings stay quiet. The ring follows the target from the date row to the day grid, or to the month arrow when the day is off the current page.

The date step also has two return invitations and two confirmations. Alternate them in order, including on return visits. Give at most two quiet hints per visit, only while the screen still waits for a choice. Listening is quiet time. Speech, taps and scrolling restart the wait. Close the mic before either hint and resume after playback.

### Beats

The shorter wait applies after three separate calendar openings, three changes that still leave the choice unresolved, three taps on unavailable options, or moving A → B → A → B without making a new choice. Changing months, ordinary back navigation and tapping the same selected date do not count as repeated changes. Wait for a pause after the last interaction or speech. Use the usual screen hint without suggesting the learner is confused. Keep the limit of two hints per visit. Independent practice and the PIN keypad have no timed hints.

“धीरे बोलो बेटा”, “हळू बोला” and “Speak more slowly” set playback to 80% with pitch correction. “पहले की तरह बोलिए”, “नेहमीप्रमाणे बोला” and “Normal speed” restore 100%. An interrupted tour resumes from the current thought, including when the learner used **Let me speak**. Remember the requested pace on this device for later practice and return greetings. Forget my progress restores normal speed. Synthesis settings stay the same.

The aim is to teach, not to get the booking finished. A line is spoken in beats, split by ` | ` in the recipe. The separators divide thoughts for editing only. Synthesize the whole short explanation in one request and display its full caption in the bounded scroll area. Do not stitch separate voices or invent caption timestamps. A short 150 ms breath follows the complete explanation; a new screen settles for 180 ms before its line starts. Punctuation already supplies the sentence pauses. A tap stops the line at once, and the companion moves on to what was tapped. After the last beat it listens. If speech fails, leave the caption up long enough to read, including the final beat.

A line may also name the part of the page that each beat is about, in `points`. That part gets a ring while its beat is said, so the learner sees what is meant. Such a line is the one exception to the rule above: each beat is its own recording and caption, because one continuous recording cannot tell the app when to move the ring. A part is named only when the words are about it. The UPI pages use this, including the checkout opened from bus and train bookings. The microphone stays off while the keypad for a practice PIN is open. Recorded speech and replay still work.

The UPI page speaks before any lesson is chosen. It gives its full welcome once each time the app is opened, and one short line after that. The tour of the payment home is also given once, in the first lesson, and later lessons go straight to the task.

A wrong date is named by its weekday, because "yeh Ravivaar hai" teaches more than "yeh doosri tareekh hai". Today and a later Saturday have their own words. The explanation also says why it matters: a ticket works only on its own day.

## Support levels

Each practice app has its own level. A new learner starts at level 1.

| Level | When a mistake is explained | Stuck hints |
|---|---|---|
| 1. Beside you | 1 second after the wrong choice | Both hints |
| 2. Nearby | On arrival at the review screen | Both hints |
| 3. On your own | After the attempt, on the "what would have happened" screen | Only when asked |

- **Move up** one level after an attempt with no mistakes and no "still stuck" hint. A self-correction does not count as a mistake.
- **Move down** one level after an attempt in which the same mistake happened twice.
- The learner can change the level at any time with **Help me more** and **Help me less**.
- Never announce a level as a score. Say "Is baar aap khud koshish kijiye. Zaroorat ho toh mic dabaiye."

### Exact timing

On the bus search card, **Search buses** serves as **Continue**.

- **A preselected wrong value, level 1.** Explain it when the learner taps **Continue**, so that they can notice it first. Stay on the same step.
- **A tap on Continue during the 1 second delay, level 1.** Treat it the same way. Explain, and stay on the step.
- **Typed numbers and text, level 1.** Explain on **Continue**, never while the learner is typing.
- **After the explanation, level 1.** A second tap on **Continue** moves on, even if the value is still wrong. The companion never traps the learner.
- **Bus results, level 1.** If the date is still wrong after search, replace the bus tour with a short reminder. Highlight the date and offer **Change**. Keep the buses selectable and do not count another mistake.
- **Levels 2 and 3.** **Continue** always moves on, except in the two level 2 cases below.
- **An extra on the review screen, level 2.** Explain it when the learner taps the button, not on arrival, and stay on the step.
- **A step with no review after it, level 2.** Explain on the choice, as at level 1. The UPI request is an example.
- **An attempt that ends with a mistake, any level.** Open the "what would have happened" screen.

## How it explains a mistake

Use this order, in at most three short sentences:

1. **What happened.** Name the value on the screen.
2. **Why it matters.** Compare it with the goal.
3. **What to do.** Point to one control. On the review screen, point to **Edit** beside the wrong value. It returns to that step.

> "Aapne 27 tareekh chuni hai. Humein Shanivaar, 26 ko jaana hai. Koi baat nahi, tareekh badalne ke liye yahan dabaiye."

The screen highlights the control while the sentence plays. The companion never changes the value itself.

For repeated wrong dates, alternate two recorded explanations. Both work offline.

## The "what would have happened" screen

- It opens at every level after an attempt that ends with a mistake.
- During practice it is optional. After an explanation, the learner can open it with **Dekhein, kya hota?**
- It shows the result, such as a ticket for the wrong day and the amount that would have been lost.
- It always states that nothing real happened.
- Its main button is **Wapas chalein**. It returns to the step where the mistake began and keeps the correct earlier choices.

## Language rules

- The learner chooses Hindi, Marathi, Indian English, Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati, Punjabi or Odia. Captions use only that language, in its own script. Everyday loanwords such as टिकट and ट्रेन are fine, written in Devanagari. The examples in this doc are romanised for the reader.
- Name a control exactly as it appears on the screen: "नीचे **आगे बढ़िए** दबाइए".
- Many real apps show English buttons. The first time a learner meets an important button, add the English word once: "असली ऐप में यहाँ **Continue** लिखा हो सकता है।" In captions, this is the only place English appears. Do not repeat it on later attempts, and skip it when the app is in English.
- Keep each beat under 30 words, and use two to four beats. Prefer short sentences, as people speak at home.
- Prepared audio cannot contain a calendar date. It says "Shanivaar" instead of "26". A few first beats start with the name, and are recorded for Maa, for Papa and without one.
- Always show the caption of what is spoken.

| Do not say | Say |
|---|---|
| "Galat!" | "Ek baar date dekhiye." |
| "Yeh toh easy hai." | "Aaram se, koi jaldi nahi." |
| "Phir se wahi galti." | "Ise doosre tareeke se dekhte hain." |
| "Bilkul sahi!" after every tap | Name the choice and next action on the date step. Elsewhere a tick is enough. |

## What the learner says

| They mean | Example | What the companion does |
|---|---|---|
| A question | "Yeh PIN kyun maang raha hai?" | Answers about this screen |
| Say it again | "Phir se bolo" | Repeats its last line |
| A different task | "Gas book karna seekhna hai" | Offers to open or build that practice app |
| Stop | "Bas, aaj ke liye itna" | Ends warmly, with no pressure to continue |
| Real fraud | "Kisi ne sach mein paise nikaal liye" | Gives the help described below |
| Not clear | "Haan woh toh" | Asks once to hear it again. If the next one is unclear too, it listens quietly |

Ask before leaving the current practice. Do not switch apps on a guess.

### Questions

- The companion answers about the current screen and goal in at most two complete, short sentences, 40 words and 300 characters. One useful thought at a time; do not pad an answer with stock greetings or reassurance.
- It answers the question with a concrete next action when appropriate. When asked again, explain differently instead of looping the same hint.
- It returns to practice after an unrelated question.
- If the learner says that they lost real money to fraud, it stops practice and tells them to call 1930, India's cybercrime helpline, and their bank. This line is prewritten. Both a keyword check in code and Prism can trigger it.
- Start begins hands-free practice. After speaking, listen again. An action interrupts the current turn and brings the companion along to the new screen. Mute or a spoken stop keeps listening off until the learner chooses to unmute.
- “Let me try myself” pauses automatic speech, listening and timed hints. Keep the learner's place, conversation, visible corrections and manual replay available. **Get help** resumes listening. A spoken stop also silences subsequent guidance and clears conversation memory.
- A spoken repeat replays the current thought of a highlighted tour. The replay button can still replay the full tour. Use the last individual thought as context for follow-up questions.
- The learner can talk over the companion. It stops at once and listens. **Let me speak** does the same with a tap, for noisy rooms and for iPhones. If it was only noise, the companion goes on from the same sentence.
- Never meet a question with silence. Leave only silence itself unanswered. Rest after about a minute of quiet. A tap or another companion line wakes listening. Never listen during a request, pretend payment or in the background.
- Keep the last six answered exchanges only in memory during the current attempt, including across taps and screens. Clear them on a new attempt, language/name change or spoken stop. Send them as separate user and assistant messages to resolve follow-ups; current screen facts always override earlier advice. Acknowledge worries in everyday words. Replay the last spoken line rather than falling back to the screen's opening tour.

### Speech delivery

Hindi, Marathi and English have complete prepared Bulbul recordings. The eight preview languages bundle 23 recordings each. Other prepared lines play through the server’s /api/clip route with local captions on failure. Live replies use the same speaker and exact audio profile as prepared speech in that language: 24 kHz MP3, pace 1.0, pitch 0, loudness 1 and preprocessing enabled. Do not change pace based on punctuation. Temperature is omitted because the official docs disagree about whether v4 Flash uses it. New clients play a signed GET request to `/api/speak`; the server streams Bulbul MP3 at 24 kHz. The signing text travels in a header, never the URL. The Sarvam key stays on the server. Native playback and browsers with MP3 MediaSource support can begin before synthesis completes. Browsers without that capability download the clip first. The existing POST response remains for older clients.

Android and most browsers have meter-based interruption. New iOS builds with NudgeVoice attempt it with voice processing enabled. Expo Go on iPhone still needs the button. Where live transcription is configured, interim words appear as the learner speaks. Only a final transcript can trigger a reply. Silence detection stays at 1.3 seconds until tested with real hesitant speech. See [Voice plan](VOICE_PLAN.md) for setup and limitations.

Keep Say again visible whenever a replayable line exists, including while speaking, preparing, thinking or listening. Replay uses a speaker button beside the other controls. Expand longer captions to read the full guidance. Keep replay beside the PIN caption while the microphone is off.

## Memory

The app remembers each practice app's level and the mistakes from recent attempts, on the device only. It uses them to choose the next situation. **Start fresh** deletes them.

### Responses to actions

For ordinary screen guidance and choices, try a short live reaction through `/api/guide` using current server-rebuilt facts, genuine question history and the last issued companion line. That line is verified against a prepared recording ID or an answer signature. Acknowledge choices as completed, not hypothetical, and avoid reciting prices/times without a question. A response taking more than 900 ms falls back to the complete prepared recording. Wrong choices and unavailable options keep their code-selected recordings; the model never judges taps. Do not label generated action reactions as learner speech. Failed speech playback returns to the prepared line. Audio identity/settings stay unchanged.

### Turn recovery

Do not narrate a completed selection again on an identical correct tap or when returning to its completed screen. Silence is preferable to another instruction. A labelled Let me speak control stops playback/pending replies and opens the microphone. Show Opening until recording actually begins. Ordinary mute preserves conversational memory. Failed questions show a retry caption and keep listening; they must not replay a now-completed instruction or silently mute after two failures. Done submits short replies explicitly. This does not add automatic listening during speech.

## Everyday conversation, December 28

- A complete “हाँ”, “ठीक आहे” or “got it” needs no extra explanation. During a multi-part tour, move to the next thought after a short pause. Never advance the practice itself. “Okay, what next?” is still a question.
- Keep the last useful instruction available for spoken repeat after a thank-you or a retry. A failed answer gets one gentle recorded response, then captions on consecutive failures. A second false interruption of the same thought gives the learner the floor.
- Use the current controls for direct travel questions. Point to one thing at a time. When the date picker opens, its month arrows replace the date row as the way to reach another month.
- Say what changed when it helps. In shopping, meals, recharge and bills, replace generic button reminders with the selected detail or a reason for the next check. Respect the chosen form of address without repeating it on each turn.

## Everyday Hindi and Indian English

Use familiar phone words inside short sentences, in the learner’s chosen script. For example, “एक बार डिलीवरी का पता चेक कर लें।” Pair an unfamiliar word with the action, as in “उँगली से खिसकाना” for swipe. A question about what cash on delivery means only needs to explain when to pay. Keep the exact on-screen button name when directing a tap. Match the learner’s register without adding a filler on every turn.

The Hindi pronunciation list in [hindi.ts](../src/companion/hindi.ts) is shared by prepared lines and live responses. Keep it small. Listen to the whole sentence after changing it. These are examples of usage, not a frequency ranking.

- [Cambridge Dictionary on accha](https://dictionary.cambridge.org/dictionary/english/accha)
- [Hindi Android help on touch gestures](https://support.google.com/android/answer/9440648?hl=hi)
- [Hindi payment vocabulary](https://support.google.com/pay/india/answer/7296412?hl=hi)
- [Sarvam on mixed-language speech](https://docs.sarvam.ai/api/getting-started/building-for-india)
