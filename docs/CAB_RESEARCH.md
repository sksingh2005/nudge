# Cab booking by voice

Research and proposed first lesson, 28 December 2026. No learner trial or app walkthrough has taken place. The evidence below comes from public help pages.

## What should carry over

[Uber India’s ride guide](https://www.uber.com/in/en/ride/how-it-works/) describes entering a destination, comparing rides and prices, confirming pickup and checking the matched vehicle. [Uber’s pickup guide](https://help.uber.com/riders/article/what-are-suggested-pickup-locations?nodeId=9edf05bf-ac3a-4cf8-b08e-76e9ca767f7f) explains that the suggested meeting point can be changed. [Ola’s auto guide](https://help.olacabs.com/support/dreport/360000359645) starts with a vehicle category, then asks for pickup and drop, timing, payment and confirmation.

The order varies. Teach the learner to recognise where the driver will come, where the ride will end and what the quoted fare covers. A suggested pickup deserves a second look even if the app supplied it.

## First minute

The learner says “बेटा, कैब बुक करना सीखना है।” Show what was heard and let them confirm or say it again. If they mention a real address, use fictional places for practice. Never ask for location permission.

After confirmation, say “चलिए, घर के मेन गेट से स्टेशन तक चलते हैं। फिर किराया देना भी सीखेंगे। यहाँ असली पैसे नहीं जाएँगे।” Keep the practice notice visible. The goal stays available in the practice bar.

**Goal** — Take a cab now from Gulab Apartments, Main Gate to Nayan Railway Station. Stay within ₹250. After the ride, pay once using practice UPI and check the receipt.

| Screen | What the learner can do | Companion behaviour |
|---|---|---|
| Where to? | See Home as pickup. Search fictional places or tap a suggestion. Distinguish Nayan Railway Station from Nayan Bus Stand. | If needed, point to the destination row. Avoid requiring typing. |
| Choose a ride | Compare a small cab at ₹180 arriving in 8 minutes, a sedan at ₹230 in 4 minutes and a large cab at ₹310 in 3 minutes. | Accept either affordable cab. If asked, explain that the minutes here are until pickup. |
| Meet your driver | Check Main Gate or Garden Gate using labelled rows with landmark descriptions. The selected row updates the pickup summary. | Give them time to notice a default. Highlight only the field under discussion. |
| Review | See pickup, destination, vehicle, estimated fare and payment method together. Select practice UPI. Show “Pay after ride” beside it. Change any detail in place. Confirm the practice ride. | If everything fits, leave the decision to them. Never tap for them. |
| Ride details | Show a fictional driver, car, sample plate and pickup estimate. Keep the meeting point visible. | Encourage comparing the plate and car with the ride details. No real driver, call, tracking or payment. |

The [generated recipe rules](PRACTICE_APPS.md#something-else-generated-recipes) exclude tasks requiring maps. Use named pickup choices for this lesson. Moving a map pin would need a separately designed component and a scope decision.

## The ride is booked. Is it paid?

Keep the five screens above. Add two lesson steps below. Reuse the Seekho Pay checkout inside the payment step. Booking and payment have separate statuses. Only a verified simulated payment completes the UPI goal. This fictional cab service collects the fare after the ride. Other services can collect it earlier.

6. **Pay fare.** After the learner taps **Finish practice ride**, show **Ride complete · Fare due**. Carry the chosen cab’s fare through every screen. Use a fictional service name as payee. Keep **View fare** and **Pay with practice UPI** together. Show the same name and amount again in Seekho Pay. Explain the handoff so the change of screen feels expected.
7. **Check payment.** Show the result of the same practice transaction in both apps. A successful receipt shows the amount, payee, practice reference and **Paid**. Remove Pay. Let the learner reopen the receipt from the ride history.

### What the companion says

Use the learner’s chosen form of address sparingly. Speak once when the state changes. Leave time to read. Stop a waiting line immediately if the result arrives. Keep the status visible with sound off.

| Moment | Spoken Hindi example | Behaviour |
|---|---|---|
| Booking confirmed | “गाड़ी बुक हो गई है। किराया सफ़र के बाद देंगे।” | Keep booking confirmation distinct from payment. |
| Payment handoff | “अब पेमेंट वाला पेज आएगा। नाम और किराया एक बार साथ में मिला लें।” | Highlight the payee and fare in turn. If either differs, return to fare review without authorising. |
| Before keypad | “यहाँ सिर्फ़ ऊपर वाला अभ्यास पिन डालिए। अपना असली पिन कभी मत बताइए।” | Use only the printed practice PIN. Keep the mic off and discard digits immediately. No spoken or logged digits. |
| Still processing | “अभी जवाब आ रहा है। ऐप खुला रहने दीजिए, साथ में देख लेते हैं।” | Play a prepared cue only if the wait is noticeable. Keep the mic off. Disable duplicate submission, leave exit available and avoid a countdown. |
| Pending | “अभी पता नहीं चला कि पैसे गए या नहीं। दोबारा मत दीजिए। पहले हिस्ट्री में देख लेते हैं।” | Offer **Check payment status**. Never suggest paying cash or starting another UPI payment while unresolved. |
| Closed or interrupted | “कोई बात नहीं, पहले पिछला पेमेंट देख लेते हैं।” | Restore the same fictional ride and payment reference. Open history on return. App closure alone proves neither failure nor success. |
| Confirmed failure | “पेमेंट पूरा नहीं हुआ। पहले देख लें कि खाते से पैसे कटे तो नहीं।” | Show a simulated account entry. If debited or uncertain, offer help and history. Offer a deliberate retry only after confirmed failure with no debit or confirmed reversal. |
| Success for the ₹180 cab | “हाँ, एक सौ अस्सी रुपये का पेमेंट हो गया। ये रही रसीद। अब दोबारा देने की ज़रूरत नहीं है।” | Use the actual simulated fare. Never announce success on a timer or merely because the PIN matched. |

The status check follows [payment status guidance](https://support.google.com/pay/india/answer/16920039?hl=en) and [NPCI’s UPI FAQ](https://www.npci.org.in/what-we-do/upi/faqs). Keeping the screen open helps the learner see the result. Never claim closing it makes money disappear.

Store only the fictional ride ID, selected fare, payment reference and simulated state needed for recovery locally. Never store real account details, screen captures, PINs or voice. Code owns each transition. Keep status checks available offline. No model may infer the payment result.

## Three attempts

- **plain** starts at Main Gate with practice UPI selected. The first payment succeeds and the learner checks the receipt. Either affordable ride works.
- **cab-gate** suggests Garden Gate. If the learner proceeds without changing it, show the mismatch between the driver at Garden Gate and the learner at Main Gate. Say “गाड़ी गार्डन गेट पर आती, और आप मेन गेट पर होते। अभी बदल सकते हैं।” Return to pickup with the destination and ride intact. Continue through payment.
- **cab-wait** keeps the ₹250 limit and adds “Your cab must reach you within five minutes.” Reorder the cards. Only the sedan satisfies both limits. If they pick the small cab, say “किराया तो ठीक है। बस, ये गाड़ी आने में आठ मिनट लेगी। ज़रा दूसरी वाली का टाइम देख लें।”

## Generation boundary

Use stable IDs for pickup, destination, vehicle and payment. Validate fares and pickup estimates as positive whole values. Code must find every valid ride for each attempt, including exact budget and wait limits. A single expected vehicle ID would reject a valid choice in the first attempt. Check this before connecting generation to the session reducer. Reject impossible scenarios, request one repair, then offer ready lessons. Keep all examples fictional and localise the visible and spoken details together.

## How to test transfer

On a fresh attempt, swap the order of the pickup rows and change the gate in the goal. Ask the learner to show where the driver will arrive and change it if needed. Observe whether they use the place name or repeat the earlier tap. Record where help was needed. Continue to the simulated fare. In a separate recovery trial, interrupt processing, reopen the lesson and ask “पैसे गए या नहीं, कहाँ देखेंगे?” Observe whether they find the last payment without paying again. Do not score or rush them.

Test rapid double taps, back, close and reopen during pending, a late success, a confirmed failure with no debit and a debit awaiting reversal. Each unresolved ride must have at most one active payment. A late success must show one receipt and no Pay action. Repeat with voice muted and Sarvam unavailable. No real booking or payment is required.
