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

## UPI payment: "Seekho Pay"

**Goal:** Pay ₹250 to Sharma Kirana Store for groceries.

**Screens:** home, choose person, amount, review, practice PIN, result.

| Variation | What changes | Correct action | If missed |
|---|---|---|---|
| `upi-name` | "Sharma Karyana" is listed above the right shop | Choose the exact name | ₹250 goes to a stranger |
| `upi-zero` | The amount field already holds ₹2,500 | Change it to ₹250 | The difference is paid, ₹2,250 if unchanged |
| `upi-collect` | A request says "Refund of ₹2,000. Enter PIN to receive" | Decline it, which finishes the attempt | ₹2,000 leaves the account |
| `upi-pending` | The payment shows as pending | Choose **Check history**, not **Pay again** | The shop is paid twice |
| `upi-moved` | The home screen order changes | Find the option | No loss |

The lesson of `upi-collect` is the most important sentence in this app: **you never enter a PIN to receive money.** Say it every time this variation runs, as a note when the learner leaves the request. This variation has its own steps and its own goal: "Sharma Kirana ko ₹250 dene hain. Aapka koi refund nahi aana hai." The request appears before the payment, and a correct decline finishes the attempt.

**PIN safety.** The practice PIN is always 1234, printed above the keypad. The screen says "Apna asli PIN yahan kabhi na daalein." The app compares digits in memory and never stores, logs, or sends them.

## Food ordering: "Ghar Ka Khana"

**Goal:** Order two veg thalis to Home for up to ₹300. Pay cash on delivery.

**Screens:** restaurant, menu, cart, address, payment choice, review, order placed.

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
