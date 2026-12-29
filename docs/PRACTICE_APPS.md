# Practice apps

A practice app is data, called a recipe. The same screens and companion run every recipe. [Architecture](ARCHITECTURE.md) defines the types.

## Rules for every recipe

- The goal states every fact needed to make the right choice. The learner never has to guess.
- Attempt 1 is the plain version, except in the 1-minute demo. Each later attempt adds one variation.
- Choose the next variation from the learner's last mistake. If there was none, choose one not seen yet.
- Every variation has at least one correct way to finish.
- Build the variations marked "first" in the [checklist](CHECKLIST.md) before the others.
- Dates are resolved when a session starts, so that past dates cannot be selected. "Saturday" means the next Saturday, 1 to 7 days ahead. `bus-date` preselects the day after it.
- App names and shops are fictional. City names may be real.
- Every control uses the language the learner chose. The companion mentions the English word that real apps may show, once.

## Ticket booking: bus and train

The learner taps "Ticket book karna", then chooses bus or train. These are two recipes that share the destination, date, review, and pay screens.

### Bus: "Chalo Bus"

**Goal:** Go from Lucknow to Rampur, Uttar Pradesh, this Saturday. One seat, up to ₹500 in total, with no extras. A window seat is preferred, but any seat is fine.

**Screens** include a search card with Lucknow and Rampur filled in, the bus list, seat, review, pretend payment and ticket.

On the plain card today is already selected. The goal is still the first Saturday strictly after today. Swipe the date row or open the calendar and use its month arrows. Both pick the same date. **Search buses** first explains an untouched wrong default and then allows the learner to continue. The calendar shows full months with only the next 30 days including today enabled. A future train recipe can provide its own search label.

| Variation | What changes | Correct action | If missed |
|---|---|---|---|
| `bus-date` | Another day is preselected | Choose Saturday | Ticket for the wrong day |
| `bus-name` | Rampur, Himachal Pradesh is listed first | Choose Uttar Pradesh | Ticket to the wrong state |
| `bus-seat` | No window seats are left | Choose any free seat | No loss. A note on the seat screen says another seat is fine |
| `bus-extra` | Travel insurance of ₹49 is preselected | Remove it | ₹49 extra |
| `bus-moved` | The bus list order and the button position change | Find the bus and continue | No loss |

### Train: "Meri Rail"

**Goal:** Go from Lucknow to Rampur, Uttar Pradesh, this Saturday. One Sleeper ticket for Sunita Devi with a confirmed seat, up to ₹400 in total.

**Screens:** destination station (Lucknow is already filled in as the start), date, train list, class, passenger, review, pay, ticket.

The passenger screen is a `choose` step with a saved list of invented names. The learner never types a real name, age, or identity number.

| Variation | What changes | Correct action | If missed |
|---|---|---|---|
| `train-date` | Another day is preselected | Choose Saturday | Ticket for the wrong day |
| `train-waitlist` | The first train shows "WL 24", and a later one shows "Available" | Choose the available train | A ticket without a confirmed seat |
| `train-name` | Rampur Hat, a station in West Bengal, is listed first | Choose Rampur, Uttar Pradesh | Ticket to the wrong state |
| `train-class` | 3A is preselected and costs more | Choose Sleeper | The ticket goes over the ₹400 limit |
| `train-moved` | The train list order and the button position change | Find the train and continue | No loss |

"WL" is the hardest idea here, so its hint explains it: "WL matlab waiting list. Seat abhi pakki nahi hai."

Trains and fares are invented. The app says so on the ticket.

## Full UPI checkout across lessons

**Agreed design, December 28.** Every ready and generated lesson that offers UPI must take the learner through the entire simulated payment at the point money is due. The sections below describe existing coverage. This is the target for implementation and testing.

| Journey | When the learner practises payment |
|---|---|
| Bus, train, movie, prepaid hotel or appointment | After reviewing the booking, including fees, before issuing a paid confirmation. |
| Shopping, food, groceries, medicines or a gas refill | On choosing online payment at checkout. Keep cash on delivery as a separate branch. Add a UPI goal to food alongside its existing cash goal. |
| Cab or another service billed later | Select the method at booking. Show the final fare and pay at the end of the service. For a prepaid scenario, collect at booking and show the paid receipt at the end. Never collect twice. See [cab research](CAB_RESEARCH.md). |
| Recharge, electricity, transfers and shop QR | Enter from Seekho Pay. Keep the initial provider, recipient, amount or simulated scan steps. Continue within the same payment app. |
| Free booking, pay later, cash or a declined scam request | Show what is due and when, if anything. Never invent an online payment. Checking a balance remains a separate non-payment exercise. |

### What the learner does

1. **Review the total.** Show the itemised bill, fees, discount and final amount. State who collects it and whether it is due now. Allow changes before authorisation.
2. **Choose how to pay.** For a merchant checkout, select UPI and choose the fictional Seekho Pay app. Explain the change of screen. Never launch a real app, open a payment link or request account setup.
3. **Check the recipient and account.** Show the expected recipient, fictional UPI ID, exact amount and a masked practice bank account. Let the learner check or switch the practice account. Keep merchant amounts fixed. For a transfer, let them enter the amount before review. A mismatch is a reason to go back and check.
4. **Authorise once.** Show Pay with the amount, then the shared practice keypad. Use only the displayed practice PIN. Stop the microphone before the keypad opens. No real PIN, OTP or account details. A wrong practice PIN can be retried without starting a second payment.
5. **Wait for the result.** Start a single simulated transaction. Keep the amount visible. Ignore duplicate taps. Use one gentle recorded prompt if the wait is noticeable. “थोड़ा वक़्त लग रहा है। ऐप खुला रहने दीजिए, साथ में देख लेते हैं।” Leave exit available. No listening while processing.
6. **Check status.** Success, pending, failed and reversed are distinct. On interruption, reopen the same simulated transaction in history. Pending or an unexplained debit means check status and offer help, with no repeat payment or cash fallback. Offer a deliberate retry only after a confirmed failure without debit or a confirmed reversal. Closing the app does not establish failure.
7. **Return and verify.** Show the payee, amount, time, status and fictional reference in history. Return to the original merchant. Verify the matching payment before marking it paid. If payment succeeded but the ticket or order is missing, show “Payment received · Booking being checked” and offer order status or help. Never ask for another payment. Finish on the matching receipt or a clear unresolved status with a safe next step.

### Implementation checks

Use one shared checkout for ready and generated lessons. Count it as one reusable part of a generated recipe so the three-to-seven-step limit cannot truncate payment. Code calculates totals and owns payment transitions. No model decides whether money moved. Keep recovery data local and fictional. Prepared audio and visible guidance must work offline.

For each payable journey, test an edited total, wrong payee, wrong practice PIN, duplicate tap, exit during processing, pending followed by success, failed without debit, debit awaiting reversal and successful payment with a delayed merchant confirmation. Verify no duplicate debit and no premature paid receipt. Check cash and free branches separately.

References include [UPI merchant handoff and verification](https://developers.google.com/pay/india/api/android/in-app-payments), [payment status and reversal guidance](https://support.google.com/pay/india/answer/16920039?hl=en) and [NPCI’s UPI FAQ](https://www.npci.org.in/what-we-do/upi/faqs). The lesson simulates an existing PIN-based UPI setup. Actual apps may differ.

## Ticket checkout

Both reviews lead to a UPI app chooser. Seekho Pay opens directly on the confirmation screen with Chalo Bus or Meri Rail and the final fare. The train total includes the booking fee. Go back to edit the journey. The practice keypad, privacy reminder, retry and voice recordings are shared with the standalone lessons. A correct practice PIN starts the simulated payment. Booking mistakes still lead to the consequence screen.

This models [mobile UPI intent checkout](https://www.cashfree.com/blog/payment-processing/) and the [return to the merchant](https://developers.google.com/pay/india/api/android/in-app-payments). No external app opens and no money moves.

## Payments: "Seekho Pay"

**Recharge & bills** sits alongside the existing UPI lessons.

| Lesson | What the companion explains |
|---|---|
| Mobile recharge (`recharge`) | Match the saved number and operator, compare price and validity, and distinguish a daily data allowance from a total allowance. Review the number and plan before paying. |
| Electricity bill (`electricity`) | Find the provider and consumer number on a sample bill. Match the saved connection, check the bill month, amount and due date, and distinguish a paid bill from one that is due. |

Both lessons use Seekho Pay's simulated UPI confirmation, practice PIN and receipt. They use fictional details and prepared guidance in Hindi, Marathi and English.

Home opens `/upi`, where all seven lessons are available immediately. The five UPI lessons below start with their own goals and a practice copy of the Seekho Pay home page. The button for the goal opens the next page. The others explain what they do. Closing or finishing takes the learner back to the lesson chooser.

| Lesson | First round | Next round |
|---|---|---|
| Shop QR (`/practice/upi`) | Pay Sharma Kirana Store ₹250 for groceries | Decline a fake refund, then check an extra zero |
| Mobile number (`upi-mobile`) | Copy ten digits, check Meena’s name and send ₹500 | `mobile-lookalike` changes the last digit |
| UPI ID (`upi-address`) | Copy meena@seekho, verify Meena’s name and send ₹300 | `address-lookalike` changes one letter in the handle |
| Bank account (`upi-bank`) | Copy the grouped account number and IFSC, verify Meena’s name and send ₹1,000 | `bank-lookalike` changes one account digit |
| Balance (`upi-balance`) | Use the practice PIN to see ₹8,450 without sending money | In `balance-call`, hang up on a caller asking for the PIN and check the balance yourself |

A mismatched entry shows Reena. The learner can edit the details, or continue to see the wrong name again at review and the consequence after the practice PIN. The balance example teaches that checking a balance and sending money can require a PIN. Receiving money never does. Never tell a caller the PIN or balance.

Only the entry screen holds the typed details. The session gets `meena` or `other` after verification. No real lookup runs.

### Shop QR

**Screens:** home, scan the shop's QR, amount, check, practice PIN, result.

The QR is a drawing that no real app can read, and the camera is never opened. `upi-zero` and `upi-collect` are built. `upi-pending`, `upi-name`, and `upi-moved` are not.

| Variation | What changes | Correct action | If missed |
|---|---|---|---|
| `upi-name` | "Sharma Karyana" is listed above the right shop | Choose the exact name | ₹250 goes to a stranger |
| `upi-zero` | The amount field already holds ₹2,500 | Change it to ₹250 | The difference is paid, ₹2,250 if unchanged |
| `upi-collect` | A request says "Refund of ₹2,000. Enter PIN to receive" | Decline it, which finishes the attempt | ₹2,000 leaves the account |
| `upi-pending` | The payment shows as pending | Choose **Check history**, not **Pay again** | The shop is paid twice |
| `upi-moved` | The home screen order changes | Find the option | No loss |

The lesson of `upi-collect` is the most important sentence in this app: **you never enter a PIN to receive money.** Say it every time this variation runs, in the explanation and in the finish line. This variation has its own steps and its own goal: "Humara koi refund nahi aana hai." There is no payment in this round, and a correct decline finishes the attempt.

**PIN safety.** The practice PIN is always 1234, printed above the keypad. The screen says "Apna asli PIN yahan kabhi na daalein." The app compares digits in memory and never stores, logs, or sends them.

## Online shopping: "Apni Dukaan"

If a search has no matches, tap the speaker to hear how to clear the search or use a suggestion. On either product page, tap a detail to hear the terms for that saree. Compare the cotton saree’s return window with the silk saree’s damaged-item replacement policy.

Order one blue cotton saree for ₹500 or less to the saved practice Home address. Search by product name or tap a suggestion, compare the cotton and silk listings, then open the product details. The companion explains the fabric and length, average rating and rating count, current price, delivery, cash eligibility and return conditions. The silk listing can be inspected for comparison.

The shopper chooses a colour and adds one practice item to the cart. Viewing another product preserves the cart, which supports one or two units and can be emptied. The shopper chooses a saved fictional address and reviews the total. Cash on delivery leads to a practice order confirmation with the amount due at delivery. UPI opens Seekho Pay with the shop and amount filled in, then returns to the order confirmation after the practice PIN. The microphone is off on the keypad. Wrong choices have recorded explanations, and prepared speech covers each screen in Hindi, Marathi and English.

## Food ordering: "Ghar Ka Khana"

**Goal:** Order two veg thalis to Home for up to ₹300. Pay cash on delivery.

**Screens:** restaurant search, menu, cart, itemised bill and optional tip, address, payment choice, review, order placed. See [food research](FOOD_RESEARCH.md).

| Variation | What changes | Correct action | If missed |
|---|---|---|---|
| `food-address` | "Office" is preselected | Choose Home | Food goes to the wrong place |
| `food-type` | Veg and chicken thalis look alike | Choose veg | The wrong meal arrives |
| `food-count` | The cart already holds three | Reduce it to two | One extra meal is charged |
| `food-tip` | A ₹30 tip is preselected and the total passes ₹300 | Remove the tip | The order goes over the ₹300 limit |
| `food-pay` | Online payment is preselected | Choose cash on delivery | The amount is paid online |

## Raasta Maps

The optional **Use my location** preview requests a foreground position only after **Show once**. OpenStreetMap receives area tile requests. The preview cannot send a location to a contact. Closing it discards the position from the view. The lessons work without permission or a network connection.

Choose a one-time location pin, live sharing, or distance and directions. The blue dot, park, contacts, routes and travel times are fictional. Search filters the supplied places on the device. A one-time pin stays put. Live sharing shows a change of position and lets the learner stop early. The route lesson compares walking, driving and taking a bus before walking to the station.

Drag and zoom the local street map or recenter on the blue dot. Hold an empty spot to drop a pin. The ruler measures straight-line distance from that pin or, by default, from the park to the crosshair. Directions show the distance along the selected route. Live sharing opens through Profile, Location sharing and New share. To stop, reopen Location sharing and choose the person. Navigation moves in two simulated legs and supports pause, resume and exit. Generated practice apps still cannot request maps, device location, contacts or external sharing.

## Voice requests on Home

This is what is built. The learner says a task on Home. Saaras turns it into text, the learner confirms the words, and Sarvam 105B matches it to a ready lesson. Code checks the match and allows one repair. An unsupported request leaves the ready lessons available. For a cab, the model also proposes three fictional fares. Code checks their range and order, then builds the lesson.

## Planned: generated recipes

Nothing in this section is built. Do not describe it as working in the README, video or submission.

The learner asks for a task that has no ready lesson. This example shows the flow: "Mujhe gas cylinder book karna seekhna hai."

1. Saaras turns the speech into text.
2. The app shows what it heard and asks the learner to confirm.
3. Sarvam-105B writes a recipe with three to seven steps, `plain`, and two more variations.
4. Code validates it. If it fails, the app sends the errors back once for repair.
5. If it fails again, the app says that it cannot build this one yet and offers the ready practice apps.

**Supported:** tasks made of searching, choosing, dates, simple details, review, and payment. Examples are gas booking, mobile recharge, electricity bills, cabs, and doctor appointments.

**Not supported:** tasks that need free drawing, maps, cameras, or file editing. Also refuse tasks that would teach harm, such as opening someone else's account.

Every generated app carries this line: "Yeh sirf practice ke liye hai. Asli app thoda alag dikhega."

## Mistakes a generated-recipe validator must catch

- A step whose correct answer is not among its options.
- A goal that does not contain a fact needed by a step.
- A variation that has no correct way to finish.
- An accepted choice that takes the total over the limit. Code calculates every total.
- A name on our blocked brand list, a phone number, or a web link. The prompt also forbids brands, because the list cannot be complete.
- A field that asks for a real PIN, OTP, card, Aadhaar, or password.

## Spot a scam

Open from Home or ask to practise recognising scams. The six groups cover payments and refunds, high-pressure calls, suspicious messages, impersonation, official-looking notices, and money offers. Every example is available immediately. The learner hears the fictional request framed as practice and the options in the same order they appear on screen. Neither button carries out the action. The companion explains what to notice, with a retry after an unsafe response and no score or timer.

To check manually, try both responses to a refund request, replay the explanation, then open a family voice impersonation example. Check that leaving stops speech. Open real help from an example and confirm that no call starts automatically. Repeat with large text and each language.
