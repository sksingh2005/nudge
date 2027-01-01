# Decisions

## Decided by the user

| Decision | Reason |
|---|---|
| Use one All lessons tab and keep the saved cab under Travel | Avoid duplicate navigation and competing return invitations on Home. |
| Keep voice search available throughout the Practice list | Beginners may know what they want to do without knowing the name or category of a lesson. |
| Prioritise people with no prior smartphone experience. Split Home and Practice into two labelled tabs. | A first visit should offer a few familiar tasks and one way to speak. The complete list remains one tap away, with no required onboarding lesson. |
| Offer Teach me, Give me a task and Let me explore in Bus | The learner can choose how to practise each time. Reuse the booking and pretend payment screens. An available date in Explore is a personal choice. |
| Keep one interactive bus demo on the landing page | The user wants the page to show the range of skills through an overview while visitors follow one story. |
| Open the website with Maa’s question, then let visitors correct a practice ticket | The user chose the illustrated conversation, interactive dates and paper ticket for the landing page. Detailed choice screens keep Service Desk. |
| Removing fear and building confidence is the goal | Fear of a mistake stops people, more than missing knowledge |
| The companion is the centre of the product | It acts like a son or daughter sitting beside the learner |
| It explains a mistake when it happens, in the learner's language | That is when the explanation is useful |
| One app holds several practice demos | One link, with bus and train tickets, UPI, food, and more |
| Learners can use any practice demo | No locks or fixed order |
| Sarvam products must power the app | Hackathon requirement and central to the idea |
| Ticket booking covers both bus and train | The user asked for both on December 25. The original story is about a train ticket |
| Prism and translation are part of the plan | The user agreed on December 25. Prism understands what the learner means, and translation adds a second language |
| Plan in docs before writing code | Every agent needs clear context |
| The app and repo are called Nudge, under the MIT license | The user created the repo on December 25 |
| The user is registered for the hackathon | Confirmed on December 25 |
| The team is Prompters: Shashank Singh and Sushant Tiwari | Confirmed on December 29 for the final entry |
| Movement in the practice apps should feel like real Indian train, bus, UPI, and food apps | The user asked on December 25. The learner should recognise the real app. See Motion and sound in [Design](DESIGN.md) |
| Expo with pnpm, on the latest stable SDK | The user asked for it on December 25. One project covers Android, iOS, and the web link |
| Use Service Desk for detailed choices | Keep ruled rows for comparisons. The December 28 Home decision below replaces the original Home list. |
| Seekho Pay keeps its own look | The user asked for UPI to resemble a real payment app, so it is the one exception to Service Desk: blue buttons, a grey page, white cards and a still banner. |

## Companion captions, December 30

At 360 px a long question could fill both lines of the compact strip. Keep the question to one line in the preview so the answer starts in view. Expanding restores the full question. If microphone permission is blocked at the start of a lesson, show the settings guidance above the opening caption while idle. Keep the practice instructions available when expanded.

## Proposed, waiting for the user

These are written into the docs as the working plan. The user has not confirmed them.

| ID | Proposal | Alternative |
|---|---|---|
| P1 | The companion explains at once at first, then steps back over three levels | Always explain at once |
| P2 | Learners can ask for a new practice app by voice. Today a request opens a ready lesson, and only cab fares are generated | Only the ready apps |
| P3 | The learner picks a language at first launch, and each screen uses only that language. The user asked for this on December 25, because mixed text looked untidy. Hindi, Marathi and English are complete. Eight more were added as previews on December 29 | Only the three complete languages |
| P4 | A family member's own recorded warnings are left out of this version | Add recording after the core works |
| P5 | Judges use the web link, and we also test on an Android phone | Give judges an Android APK as well |
| P6 | The companion has a voice but no face | An illustrated character |

## Open questions

| ID | Question | Needed by |
|---|---|---|
| Q4 | Which parents can test? None had by December 29 | Before the final entry |

## Technical decisions

| Decision | Reason |
|---|---|
| Code finds mistakes, not the model | We know the goal and every tap, so a guess would only add errors |
| Web opens the introduction at `/` and Home at `/home`. Native keeps Home at `/`. | Families can share the story or link straight to practice. In-app Home links skip the introduction. |
| Practice apps are data | One companion works in all of them, and new ones can be generated |
| Audio for ready recipes is prepared in advance | The companion answers at once and the demo survives an outage |
| The bus app is finished with one mistake, the wrong date, before anything else is added | The user asked on December 25 for one thing done well and easy to change later. Both cities are filled in, every bus meets the goal, and the first version ended with a single tap to pay |
| The goal holds the right values, and rules compare against it | A rule can never disagree with the goal the learner reads. UPI amounts and food counts fit the same shape |
| Navigation decides which screen is open, and tells the session | The back gesture, the browser and our own buttons then all behave the same |
| Recordings name the weekday, and the caption adds the full date | A recording cannot know the date. `spoken` in the recipe holds the words to record |
| Every offered language has prepared and live speech: Hindi Roopa, Marathi Ishita, English Aparna | The collaborator requested improvements in all languages after testing Hindi in iPhone Expo Go. Marathi still has its own speaker because there is no Marathi Roopa. English voice choice awaits a listening review. |
| The web plays every recording through one sound element | An iPhone blocks sound that starts after a tap, unless a tap already started that same element. `expo-audio` makes a new one for each recording |
| `/api/ask` replaces `/api/listen` and `/api/answer` | One request is quicker, and the server can start the answer while Prism is still deciding |
| The learner sees what the companion heard | They can tell a misheard question from a wrong answer |
| On December 26 the user asked for the date step to match the search card and calendar sheet of a real booking app | Start with today selected, teach both ways to change it and keep the goal and companion usable outside the sheet. Use our own branding and omit promotions, history and route swapping. |
| On December 26 the user requested hands-free conversation from Start. Phones ask once after language selection and web asks on Start. | A parent can talk without first tapping a mic. Mute persists within practice. Controls only cancel the current turn. Quiet stays local and listening rests after a minute. |
| On December 26 the date step became the first conversational step | Confirm the chosen Saturday, name the next button and offer two quiet hints. Recorded alternatives keep it usable offline. |
| On December 26 the user asked for a companion that teaches like the learner's own son or daughter, before any other practice app | Every screen gets a tour, every tap gets an answer, and a wrong tap gets its reason. The learner can choose to be called Maa or Papa |
| Prepared and live speech share a 24 kHz profile, fixed pace 1.0, pitch 0 and loudness 1 | After another physical iPhone test, the collaborator reported voice/tone changes. Remove delivery differences instead of changing speed for questions. The docs conflict about v4 temperature, so omit it rather than claiming it controls consistency. |
| Keep Hindi Roopa after the second listening comparison | The collaborator listened to identical continuous samples from Roopa and Aparna and chose A, Roopa. This approves the speaker preference, not the whole app’s naturalness. |
| Synthesize each complete short explanation once, except where a ring follows the words | Separate recordings reset prosody between thoughts. Keep recipe separators for editing, show the complete caption in its bounded scroll area and keep tap-to-interrupt. Provide Hindi speaker comparisons before replacing the selected voice. On December 26 the user asked for a ring that moves with the description, so a UPI line that points at parts of the page is recorded one thought at a time. |
| Keep six exchanges within an attempt and provide them as user/assistant context | Topic labels lost the meaning of follow-ups and taps reset history. Current server-rebuilt facts and system instructions take precedence; prior exchanges never supply authoritative screen facts. Clear memory on a new attempt, language/name change or spoken stop. |
| Stream signed live speech through the server, with text in request headers | Native players need not wait for a complete downloaded file. No API key or spoken text is placed in an audio URL. Browsers that cannot progressively play MP3 retain complete-file playback. Older clients retain POST support. |
| Retain conservative silence detection. Let the learner talk over the companion where the platform removes echo | The collaborator wanted this tested on phones first. The user then found that the companion neither stopped nor answered when talked over. Android and browsers cancel echo, and the server removes the companion's own words. An iPhone stays half-duplex with a button. A test on real phones remains open. |
| UPI screens use white and grey, with blue for buttons and tiles and green for ticks | On December 26 the user did not like large green boxes, and later asked for the look of a real payment app |
| Seekho Pay copies the layout of a real payment app's home page, and no brand's name, logo or pictures | On December 26 the user shared a screenshot, so that the learner recognises the real app. It stays light, because the app has one theme |
| Bus and train checkout open Seekho Pay with the fare and merchant filled in | On December 26 the user asked to connect both bookings to the existing UPI experience. This replaces the earlier plan for separate bus payment work. Keep the standalone lessons. Use recorded guidance, silence the microphone during PIN entry and return to the booking after the simulated result. |
| On December 26 the user asked to choose a UPI task before opening Seekho Pay | Offer QR, mobile number, UPI ID, bank account and balance together. Keep the original QR link working and teach the same payment grid in each lesson |
| Seekho Pay includes electricity bills and mobile recharge | On December 27 the user asked for both lessons inside the payment app. Use saved fictional numbers and accounts, show the relevant bill or plan details, then reuse the practice UPI review, keypad and receipt. |
| Apni Dukaan teaches online shopping with a searchable saree catalog | On December 27 the user asked to start shopping practice. Use original products and imagery, explain the details in place, and offer cash on delivery or a handoff to the existing Seekho Pay practice checkout. |
| Apni Dukaan uses a pinned search header, photo grid and image-led product page | The user shared shopping screenshots to make the lesson easier to recognise. Keep Nudge colours and place the companion’s explanations next to the relevant controls. |
| Both sarees have recorded explanations and empty searches have spoken help | Learners can compare payment and return terms at their own pace. The comparison page has no colour choices, so it skips timed colour prompts. |
| Apni Dukaan product cards open details directly, and checkout keeps the order total beside the main action | Match familiar shopping behaviour. Keep the price breakdown and edit controls available as learners review their practice order. See [Shopping UI research](SHOPPING_RESEARCH.md). |
| Give Apni Dukaan a dedicated storefront, image gallery and independent practice cart | The user wanted the full shopping experience on a separate branch. Preserve the single-item lesson and Nudge companion. Restore the saved cart on every checkout entry, including browser Back and Forward. Apply a new colour to the cart when the shopper taps Add to cart. Use a shop-specific plum and warm-paper palette around the original saree photography. |
| Keep every recipient entry local to its screen | A learner might type real details. Code compares them with a fictional slip and passes only a name match to the session and companion |
| Distinguish checking the balance from sending money | Both use a practice PIN. Checking the balance moves no money, and receiving money never requires a PIN |
| A ring follows the companion's words around the page | On December 26 the user asked for an overview of the first page, with a circle or rectangle on whatever is being described. The code names the part for each beat, so the ring never depends on a model |
| Keep UPI information off solid green panels | The learner should see the amount first. Use plain labels and a separate privacy reminder. |
| Recordings say "पिन" where the screen shows PIN | Bulbul sometimes spelled out the Latin letters |
| In the refund lesson, "is this fraud?" is answered as a question | It is the right thing to ask there. A report of something that happened still gets the 1930 helpline |
| The learner can talk over the companion, and an unclear question gets a spoken reply | On December 26 the user talked while it was speaking. It did not stop, and then gave no answer. The microphone was off during playback, so it caught only the end of the question |
| Payment lessons always use checked, recorded words | Live wording is for bus and train taps. Advice about PINs and fraud must not vary |
| The companion waits to explain a mistake while the learner is asking something | It must never talk over them. **Continue** still explains it |
| Vercel runs our routes in Mumbai | Sarvam and the learners are in India |
| No database or sign-in | A parent should start with one tap |
| Host the website on Vercel | The user chose it on December 25. Each push to `main` deploys by itself |
| Use SDK 58, not 59 | On December 25, npm marked 58.1.5 as `latest` and 59 as `next` |
| Android and iOS use native screen changes, and a native sheet for Bus or Train | The user asked on December 25 for movement like Telegram and Twitter, using the platform's own parts |
| Practice apps use the learner's language on every control, and the companion mentions the English word once | The user agreed on December 25. The screen stays in one language, and the learner still recognises the button in a real app |
| Android's predictive back stays off | In SDK 58 only Expo Router's experimental stack documents support for it. The standard stack we use does not animate it |

| Ordinary tap reactions can use live Sarvam wording, with prepared fallback | The collaborator said the voice improved but dialogue still felt scripted. Send current choices and the last issued companion line; treat completed choices as completed. Use a 900 ms deadline, keep corrections deterministic, and keep the chosen voice unchanged. |

| Add explicit interruption and recover to listening | Physical iPhone feedback exposed missed replies and repeated completed instructions. Let me speak cancels the active turn without erasing memory. Retain the button alongside meter-based interruption and as the fallback in Expo Go on iOS. |
| Stream only detected questions through a separate relay | Keep Sarvam credentials server-side and preserve the existing correction logic. Use direct Saaras realtime with signed finals and a recorded fallback. Custom iOS builds use a local voice-processing module because the SDK 58 microphone stream selects a record-only audio session. Physical validation remains open. |
| Give the learner room to try independently | A direct request to try alone turns off automatic speech, hints and the mic until help is requested. Preserve conversation and visual corrections. Direct stop and repeat requests can also skip answer generation after transcription. |
| Keep the current thought and bound the wait for speech | A follow-up during a tour refers to the highlighted thought. Allow four extra seconds for speech at the quiet recording boundary. Give live audio four seconds to begin before falling back to prepared speech or a caption. These are initial choices pending phone tests. |

Review follow-up: keep Say again visible whenever replay is available, including during speech, thinking and listening. On December 26 the user reported that the tray obscured booking options. Use a compact replay button alongside the other controls and let learners expand the two-line caption.

Review follow-up: automatic guidance and its speech use a separate allowance (12 requests/minute, 120/hour); learner questions and their speech retain 24/minute, 360/hour. Bind the allowance to the server-signed speech purpose, preserving existing question signatures, so clients cannot choose which budget pays for speech. Failed automatic reactions count only against guidance.

## Left out of this version

Real bookings or payments, copies of real apps, screen recording, accounts, a family dashboard, leaderboards, dark mode, and app store releases.

## Train booking

The collaborator approved starting train booking after the working bus flow and asked for online research first. Meri Rail uses station search by name or code, inline train-class availability, a saved passenger, and a separate pretend checkout. The first retry scenarios are the wrong-date default and the waitlist. See [Train booking research](TRAIN_RESEARCH.md) for the screen references and scope.

## Android live voice, December 27

Use SDK 58's microphone stream when a relay URL is configured. Wait for a usable PCM frame before showing listening. Fall back to the original recorder on unsupported hardware and keep the same question as WAV if the relay drops. Accept the configured relay origin alongside the browser origin because React Native derives its Origin header from the socket URL.

## Earlier hints and slower speech, December 27

Count repeated attempts locally. Bring the first hint forward to 10 quiet seconds after repeated navigation, unresolved changes, unavailable choices or calendar openings. Leave other waits at 20 seconds. Use the same hint and give the learner time to act. Keep only counters and the previous screen identifier for this attempt.

Use direct spoken pace commands after Sarvam transcription. Slow playback to 80% with pitch correction so prepared recordings, live answers and replay stay consistent without synthesizing the same words again. These timings and the speed are initial choices pending listening tests with learners.

## December 27 · Food ordering

Ghar Ka Khana uses the shopping lesson’s prepared speech and live question path. The menu holds one dish type, with one to four portions. Replace switches dishes and keeps the count. Changing restaurants clears the dish. Only the final review can place the simulated order. The lesson specifies cash, so choosing online payment demonstrates the consequence without opening a PIN screen. [Research and rationale](FOOD_RESEARCH.md).

## December 27 — Companion and practice details

Speak like a grown child sitting beside a parent. If something can still be changed, say so and offer one small next step. Leave the choice to the learner. Never pretend to be a relative.

The electricity lesson uses one fictional bill prepared offline. No personal uploads. Delivery notes are optional. Dictation starts only from the note button and returns one of two practice choices for confirmation. A spoken question stays a question. The note lasts only for this attempt.

## December 28 — Conversational guidance

The learner asked for the warmth of a son or daughter across the voice flow. Keep the existing speakers and playback profile. Use shorter prepared speech and screen-specific follow-ups, let acknowledgments pass without another lecture, and answer honestly when asked who is speaking. Live cross-app guidance remains outside this change.

## December 28 — Full UPI practice

The learner should experience the complete [UPI checkout](PRACTICE_APPS.md#full-upi-checkout-across-lessons) wherever UPI applies, including during booking. Model the actual point of payment, explain the app handoff and wait, recover interrupted attempts through history, and verify the merchant result. Keep cash and free journeys accurate. This applies to existing and generated lessons.

## December 28 — Voice requests and practice payments

Home asks for a short recording only after a tap. Saaras transcribes it and the learner confirms the words before Sarvam 105B proposes a lesson. The first generator varies fictional cab fares within a fixed route and budget. Code validates the proposal, allows one repair and builds the screens locally. Other supported requests open ready lessons. Keep the last generated cab ID locally so a learner can revisit it. Do not retain the voice request or transcript in app storage.

Each lesson keeps its latest simulated transaction on the device, with a fictional reference, selected practice choices and status. A pending payment resumes in the same lesson. Practice PIN digits are never part of this record. The result selector on the confirmation page lets learners practise a delay, a refund or a failed payment without making the first attempt unexpectedly fail.

## December 28 — Clinic appointments and LPG refills

Offer both as ready lessons and by confirmed voice request. Keep all names, prices, connections and addresses fictional. The clinic lesson collects a simulated ₹350 fee after review and before confirmation. The refill lesson offers ₹850 by UPI now or cash at delivery. Cash orders require review and show zero due now. They cannot open the payment app or PIN screen.

The clinic uses an invented patient profile, with no symptoms or personal forms. The refill uses saved example connections. Both include a plain attempt and two variations with a preselected detail to check. Only the cab generator varies fares.

## December 28 — Scam practice before companion memory

The home screen opens Spot a scam, with 28 fictional situations in six groups. Each offers two simulated actions and an optional clue. The learner can try again, skip between topics or stop the voice. The example, choices and explanation use prepared recordings. The page never starts a microphone, launches another app, moves money or saves answers. A voice request from Home still uses Saaras for transcription.

After a clue or a risky choice, offer the safe action as a practice button. An app-swap tester expected to be able to tap Decline under the refund explanation. Give the same reassurance as a correct first choice and keep Try this again available as a separate option.

Keep real help separate from practice. A fixed help page is reachable from any example. Recognised reports of actual loss or sharing a secret go straight to help from the voice request. Detection is a fallback and cannot recognise every report. Never delay help behind a quiz.

Reference guidance for this version includes [NPCI on QR and payment fraud](https://www.npci.org.in/fraud-awareness), I4C on digital arrest (its advisory PDF no longer opens; see December 29 below), [CERT-In on remote access](https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2020-0003&pageid=PUBVLNOTES02) and [the national reporting portal](https://cybercrime.gov.in/).

## December 28 - Companion memory on this device

Keep the last five outcomes per built-in recipe, the current support level, the most recent recipe ID and the learner's requested speech pace in local storage. Save only variation IDs, up to twelve rule IDs per attempt and flags for completion and independent success. Do not retain spoken turns, tap values, generated requests or Spot a scam answers in companion memory. Forget my progress clears this record. Language, form of address and simulated transaction history remain separate.

A consequence and a subsequent correction count as one attempt. Prefer a variation that exercises the missed rule, then an unseen variation, then rotate. Offer more or less help during practice and let the learner choose independent practice from the goal. Preserve explicit safety teaching in payment requests. A return greeting may mention independent success only when the learner started alone, finished without mistakes and did not request guidance or replay. Home uses prepared Bulbul clips with captions in all three languages.

## December 28 - One-minute demo

Use a separate /demo route before onboarding and from Home. The bus-date lesson starts at full support with Sunday selected. Keep the example bus and seat fixed to show the consequence and correction quickly. The return visit is explicitly simulated. It uses the same memory policy as practice, with an isolated in-memory outcome. Reverse the order of the dates for the independent turn. Use prepared Hindi audio with optional English translations and no microphone.

## December 28 - Bus search reminder

An app-swap tester noticed that after continuing with the wrong date, the next warning came only at checkout. At level 1, give one spoken reminder when search opens those results and let the learner change the date directly. Keep the review safeguard and the later timing at levels 2 and 3.


## December 28 — Maps practice

Raasta Maps is available under Travel. The learner chooses a one-time pin, limited live sharing with an early stop, or a route by distance. All locations, contacts and journeys are simulated locally. Search text stays on the device. No location or contact permission, map service or real message is needed.

## Home picture menu, December 28

The user selected the illustrated menu and asked to remove the money reassurance from Home. Keep the in-practice safety bar and payment guidance. Use six direct choices, a grouped catalogue of all lessons, a large-text list and one voice entry with a separate recording action. See [Design](DESIGN.md#home) for the shared rules and research. This replaces the former Home list and paired voice prompts.

## December 28 — Ticket booking, direction B

The user chose the compact Timetable design to reduce cognitive load. Keep Home and Seekho Pay intact. Use illustrated transport rows, compact service headers, a shared journey date and fixed primary action. Keep the goal and companion in their existing safe areas. See [research and comparison](TICKET_UX_RESEARCH.md).

Implementation choices for this direction:

- Preserve the plain and wrong-date rotation. Offer the four additional bus exercises under More practice in Teach me. City and insurance use the existing choice and correction mechanics. Only the extra-cost exercise starts with optional insurance included. Its review links back to the choice, and checkout always uses the same calculated total.
- Keep fixed goals intact. Only Explore has valid reverse routes. Edit either city or swap there, retaining the day and clearing service and seat. There is no reverse rail inventory or boarding and drop data. Keep those out until the model supports them.
- Keep the available seat count tied to the active seat layout and show only the two scripted rail classes. Use simulated references only, with no scannable travel credential.

## Compact practice headers

The user asked to remove the repeated money reminder across all lessons. Keep Close available and show the goal during choices. Remove the generic reassurance from UPI, checkout and demo screens too. Keep specific guidance about PINs, location privacy and simulated outcomes.

## December 28 — Map interactions

Use a fictional neighbourhood with interactive streets, place search and a moving position marker. Follow the Android profile menu for live sharing and place cards for a fixed pin. Keep the recorded instructions for map controls so generated narration cannot invent buttons.

## December 28 — Shop online, direction B

The user approved the compact list. This replaces the earlier shopping grid and storefront. Show both sarees immediately with colour names, price, ratings, delivery time and payment eligibility. Keep search and cart pinned. Tap the photo to inspect the fabric. Named swatches and a check mark show the choice. Keep the original companion recordings and lesson rules.

Review combines the item and colour. Editing a saved order returns to review when the cart and delivery choice still exist. Removing the last item clears the address and method. Show the final action after the payment choice. Reserve the placed-order label for the receipt and retain Seekho Pay’s existing status and history checks.

## Shop online on short screens

At 740 × 360 the fixed checkout bars hid the practice PIN warning and the last keypad row. Below 500 points high, let the shop header and action scroll with the content. At 640 points wide or more on these short screens the companion sits beside the shop. Close stays pinned. Keep the regular portrait layout at other sizes.

## December 28 — Order Food, revised B

Keep the order together in one cart. Quantity stays editable beside the dish. Delivery, tip and payment open sheets above the companion. Back discards a sheet's tentative selection. Save returns to the cart with the other choices intact. Once address and payment are present, this same cart is the recipe's review. A remaining mismatch still leads to its consequence and rewind.

Show the full cost on the menu with fees separate from the food subtotal. Explicitly warn before a restaurant switch clears the meal. Cash places the practice order at review. The phone lesson hands the same amount to Seekho Pay and only shows the food receipt after settlement. Never describe the order as placed on payment confirmation.

On short screens, food and shopping share a scrolling header and actions so the meal, delivery options and practice PIN remain reachable. When there is enough width, the companion sits alongside the lesson.

## Spot a scam, direction B

The user approved the compact topic list and the ₹850 refund shortcut. Preserve all 28 fictional examples, both response orders and progression within the original six topics. Show the learner's selection beside Edit. Back returns within the activity, including from immediate help, and Close exits. Retry clears the choice and waits quietly. This temporary history is discarded on exit and never enters companion memory.

Use the existing framed request and ordered options, the lesson alone for a clue or risky answer, and the safe acknowledgement plus lesson for success. Omit the repeated menu reassurance. Let the learner pause, resume, replay or turn off automatic voice without losing the caption. No microphone or live generation in this activity. Keep immediate help available even before the first example.

For short landscape scenarios, place the request beside the response controls so learners can compare both without scrolling past the request. Both columns scroll together. Keep a single column at large system text sizes and on narrow phones. Let Close wrap to the trailing edge when the header needs a second line.

## Seekho Pay · Direction D

Use the light payment dashboard with a sky-blue banner, pale shortcuts and a white payment history with Meena. Only fictional examples and the validated latest mobile practice payment appear there. A blue Pay button starts the mobile lesson. There is no message composer. Keep the short service labels matched to the recorded tour, the UPI ID shortcut in the lesson, and all existing task rules. An unsafe refund choice explains on the first tap and advances on the second. Decline ends safely.

## December 28 — Maps direction B

The user approved compact inline Maps B and requested push and merge. Sharing choices show their consequences, the profile entry is labelled, recipients have an Edit action, browsing offers labelled place actions and empty-search recovery, and route comparison shows every distance. The neighbourhood and lesson rules remain unchanged. Completed-app viewport and native checks remain outstanding.

## Book a Cab · Direction B

The user approved compact direction B. Preserve the ready and generated cab rules and payment checkout. Use editable endpoint rows, aligned pickup and fare columns, the existing cab illustration and a green service header. At enlarged text sizes disclose the route and stack fare with pickup time. Keep colour and number together for vehicle matching. Production speech and mistake timing remain controlled by the existing companion.

## December 29 — Optional real location preview

The learner can request a one-time foreground fix from the Maps goal screen. Explain the area visible to OpenStreetMap before asking. Keep the preview separate from the companion, practice state, contacts and simulated routes. The practice bar keeps a sharing reminder visible. Show route modes with their times and distances over a larger map.

## December 29 — Maps opening screen

Open Maps on an interactive neighbourhood with local search. One tap on a lesson starts it. Show the person, time limit or destination under the lesson title. Keep the optional real-location preview on the map, separate from the three practice tasks.

## December 29 — More control during practice

Offer the middle support level directly on the task card alongside guided and independent practice. In Hints mode, keep routine picker tours available for replay and give learners room to act. Keep mistake feedback, safety messages and help on request.

Travel sorting changes the visible list only. Keep the lesson order until the learner sorts, identify services by their original IDs and avoid hints that refer to a row number. Compare bookable fares. The cab map uses the fictional neighbourhood and follows the selected gate and destination.

Let learners revisit booking details, adjust a practice amount and explore delivery stages. Use the order's own items, address and payment method to show what is due at the door. No location request, payment, order or shipment is triggered by these controls.

## December 29 — Maps place cards and walking directions

Open on Nearby with no route selected. Keep practice shortcuts available. Selecting the park opens its share card. The profile menu separates simulated sharing from an optional real-location preview. The map target button only recentres the simulation. Long-press the map to measure from a pin. Walking instructions advance automatically, with reading time for reduced motion.

## December 29 — Practice app entry points

Use each recipe's fictional inventory on its opening screen. Let learners open a menu or product, choose a saved service or use a payment shortcut directly. Keep the regular browse path, task, practice notice and help settings available. Run the existing mistake checks for shortcuts and preserve sample-only payment flows.

Availability filters change only the displayed results. Menu search works across the three languages. The product comparison uses the existing fabric, payment and return terms. The QR poster never opens a camera.

## December 29 — Help on the current screen

Offer a hint without microphone access when a prepared recording fits the current step. After transcription, a general request for help uses the same recordings. Keep specific questions and scam lessons in the existing conversation flow. A hint can point out a correction or name the next button. It never selects an option or advances the practice session.

## December 29 — Seven additional language previews

The collaborator asked for Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati and Punjabi with the warmth of a family member helping at home. This expands P3. Keep one voice per language, use the learner’s chosen address sparingly and acknowledge the actual choice. The learner can stop, slow down, replay or try independently.

Bundle the screen copy, lesson text and 20 frequently needed recordings per new language. Keep all existing Hindi, Marathi and English recordings. For the other lines the server accepts only known lesson clip IDs and caches Bulbul audio. The choice, correction and caption work without a voice request. Native-speaker review is pending. Keep the demo’s original soundtrack.

## December 29 — Describe voice requests accurately

The docs disagreed about generated practice apps. The code matches a confirmed voice request to a ready lesson and generates only cab fares. Say this in the README, video and submission. Full recipe generation remains planned.

## December 29 — First taps and a learning path

Home starts with one suggested bus lesson. Learners can open any topic or first practise changing a selection with two pictures. Use the existing five recent attempts per recipe to suggest another try after a mistake or the next unpractised activity after a clean finish. Display independent completion only when the saved visit supports it. Free exploration still does not count.

Keep larger text on this device separately from progress. Reuse the existing speech speed preference for the new slow speech control. Add Odia as a preview with the same local and on-demand coverage as the other preview languages. Every language now includes the three short recordings for tapping practice.

## December 29 — Mobile navigation

Use the native stack for All lessons, My learning path and Practise tapping so the header, system Back and swipe gesture return to the same previous screen. Keep the Home toolbar on the mobile Home screen and preserve the existing web layout.

## December 29 — A quieter bus demo

Show one caption at a time. The top language switch changes the instructions, dates and captions together while the prepared Hindi voice continues. Keep the main action within reach on phones and let it scroll on short screens or with large system text. The demo still uses a separate practice session.

## December 29 — A calmer phone Home

The user asked for a cleaner Android and iOS Home for first-time users over 40. Show one suggested lesson with one button instead of a repeat invitation and a next suggestion together. Earlier lessons remain in My learning path. Put My learning path and More lessons side by side under the card. The user rejected them below the picture tiles. The web Home stays as it was.

Headings looked thin in the eight languages Mukta does not cover. Bundle three weights for each script, about 5 MB in all, and keep the text sizes unchanged. The user asked for standard sizes. Shorten the returning bus line to one question so the picture tiles stay in view.

## December 29 — Scam practice follows public government advice

The user asked to align Spot a scam with Indian government rules and approved these changes. This is not an endorsement, so never say or suggest that Nudge is government approved.

- Speak and show [Stop, Think, Take Action](https://www.pmindia.gov.in/en/news_updates/pms-address-in-the-115th-episode-of-mann-ki-baat/) when the page opens. Show it again with each explanation. The same address says that no agency questions people or demands money on a video call.
- Follow [RBI’s BE(A)WARE booklet](https://www.rbi.org.in/commonperson/Upload/english/Content/PDFs/English%20BEAWARE.pdf): never scan a QR code to receive money, never share an OTP even with family, and never lend a bank account (“money mules”).
- [TRAI](https://trai.gov.in/sites/default/files/2025-11/PR_No.135of2025.pdf) is moving bank service calls to 1600 numbers. Teach it as a good sign, not proof.
- Split help by need. Lost money or a shared code goes to 1930, the bank and cybercrime.gov.in. An attempt without a loss goes to [Chakshu](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2240592&reg=3&lang=2), which does not handle financial loss.
- **Call 1930** opens the phone’s dialler with the number filled in. The person still presses call. This replaces the rule that the page never opens another app. It is allowed only on the help page, never inside practice.
- Leave out RBI’s refund and liability rules. They change in 2027 and are too detailed here.

## December 30 — An Android app to download

The user asked for an Android app people can download from the website, and approved the smaller version. The website stays the main link.

- Put the Hindi recordings inside the app so its lessons keep their voice without internet. Load Marathi, English and the preview languages from the website the first time each line plays, then keep them on the phone. If a line cannot load within four seconds, show its caption. This brings the app from 167 MB to 92 MB.
- `pnpm make-audio` also writes `src/audio/clips.android.ts`. Each web address contains the recording's hash, so an older app shows the caption for a line that has since been recorded again.
- Block the storage and draw-over-other-apps permissions. Nudge does not need them.
- Publish the file as `nudge-android.apk` on GitHub Releases. The website links to the latest release, so keep that file name.
- Show only the download button on the website. The user removed the size and installation note under it. Never tell a learner to ignore phone warnings.

## January 1 — Voice requests for forms and shop QR

"Senior citizen bus pass form" opened bus tickets and "bank deposit slip" opened a bank transfer. Nudge has no lesson for forms, slips or passes, so code now returns no lesson before asking Sarvam 105B. The prompt covers wording that the code misses. Requests to pay a shop by QR opened the mobile number lesson, so the prompt now separates paying a shop from sending money to a person.
