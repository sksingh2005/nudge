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

## Something else: generated recipes

The learner taps **Kuch aur seekhna hai?** and says a task, such as "Mujhe gas cylinder book karna seekhna hai."

1. Saaras turns the speech into text.
2. The app shows what it heard and asks the learner to confirm.
3. Sarvam-105B writes a recipe with three to seven steps, `plain`, and two more variations.
4. Code validates it. If it fails, the app sends the errors back once for repair.
5. If it fails again, the app says that it cannot build this one yet and offers the ready practice apps.

**Supported:** tasks made of searching, choosing, dates, simple details, review, and payment. Examples are gas booking, mobile recharge, electricity bills, cabs, and doctor appointments.

**Not supported:** tasks that need free drawing, maps, cameras, or file editing. Also refuse tasks that would teach harm, such as opening someone else's account.

Every generated app carries this line: "Yeh sirf practice ke liye hai. Asli app thoda alag dikhega."

## Mistakes a validator must catch

- A step whose correct answer is not among its options.
- A goal that does not contain a fact needed by a step.
- A variation that has no correct way to finish.
- An accepted choice that takes the total over the limit. Code calculates every total.
- A name on our blocked brand list, a phone number, or a web link. The prompt also forbids brands, because the list cannot be complete.
- A field that asks for a real PIN, OTP, card, Aadhaar, or password.
