# Design

This is the design reference for Nudge. Apply Service Desk to new screens and practice apps. Use the existing tokens in [`src/theme.ts`](../src/theme.ts) for native and web.

## Service Desk

Design for someone using a smartphone service for the first time. Put their experience first. Assume no knowledge of app icons, payment terms or gestures. Label actions in everyday language, pair icons with words, and show only the choices needed now. Give people a way to practise by tapping without speaking. Keep a clear way back and explain the consequence of a choice before it matters.

Start with a white canvas, a clear heading, and a shared left edge for labels and controls. Group related choices with thin rules. Home uses a slim green masthead rule, a reassurance beside a short green line, and one list of large task rows. Use the same list treatment for language, name, and ticket choices.

Use a light inset for information the learner needs to refer to while making a choice, such as a route, a seat map, or a fare. Give the main action on each step the solid green button. Use outlines for secondary buttons and underlined text for actions such as changing a value on review. Keep dividers and outlines flat. Shadows, gradients, decorative badges, and promotional banners fall outside this visual style.

| When adding | Start from |
|---|---|
| A task list or a destination link | [Home](../src/screens/home/index.tsx), [task rows](../src/components/task-row.tsx), and [shared list styles](../src/components/service-list.ts) |
| A set of choices | [Language choices](../src/components/language-list.tsx) for settings, or [station and passenger choices](../src/screens/practice/steps/choose.tsx) inside practice |
| A practice step | [Step layout](../src/screens/practice/step-screen.tsx), [goal bar](../src/screens/practice/practice-bar.tsx), and [companion strip](../src/screens/practice/practice-strip.tsx) |
| A review or receipt | [Booking review](../src/screens/practice/steps/review.tsx) and [practice ticket](../src/screens/practice/ticket-card.tsx) |
| A button or text treatment | [Shared button](../src/components/button.tsx) and [app text](../src/components/app-text.tsx) |

Keep food in the same visual system as bus and train. Seekho Pay uses blue buttons, a grey page, white cards and one still banner. Apni Dukaan uses plum actions, warm paper and its own fabric photography. The practice, companion, and consequence areas keep their own colour roles across all tasks.

## Main idea: two layers

The learner must always know which part is the practice app and which part is the companion.

- **The practice app** uses a white service screen with labels in the learner's language and familiar controls. The goal and safety notice stay in the light practice bar above it.
- **The companion** sits in a marigold strip below the practice controls. Reserve marigold for the companion, the control it points to, and the logo dot that represents it.
- **"What would have happened"** turns the practice area indigo. That area shows the possible result while the goal bar and companion stay familiar.

```text
+------------------------------+
| Practice. Asli paisa nahi.  X|  practice bar, always visible
+------------------------------+
|                              |
|     Practice app screen      |  scrolls
|                              |
+------------------------------+
| [ Continue                 ] |  app's own button
+------------------------------+
| Aapne 27 tareekh chuni hai.  |  companion strip, marigold
| Humein 26 ko jaana hai.      |
| [Phir se suniye]     (Mic)   |
+------------------------------+
```

## Colours

| Token | Value | Use |
|---|---|---|
| `page` | `#F1F5F3` | Inset fields and alternate paper surfaces |
| `card` | `#FFFFFF` | Main canvas and white surfaces |
| `ink` | `#17302B` | Main text |
| `muted` | `#4A615B` | Secondary text |
| `line` | `#75877F` | Control outlines and ruled lists |
| `action` | `#0B6655` | Primary buttons and filled selections with white text. Also used for links, icons, and the masthead rule |
| `actionSoft` | `#D5E6E0` | Selected row fill, quiet dividers, and light parts of pictograms |
| `pay` | `#0F56B3` | Buttons, tiles and links inside Seekho Pay, with white text. The tick stays `action`, because the companion calls it green |
| `pay-soft`, `pay-hill` | `#DCE9FA`, `#A9C9EE` | Seekho Pay's banner and its picture |
| `faces` | Brown, purple, teal, rose | Circles behind the first letter of a person's name, with white text |
| `companion` | `#FFC53D` | Microphone and highlight ring, with `ink` text |
| `companionSoft` | `#FFF0C7` | Companion strip, with `ink` text |
| `whatIf` | `#45489B` | "What would have happened" background, with white text |
| `whatIfSoft` | `#E9E9FA` | Receipt on that screen, with `ink` text |

Measured contrast: every text pair above is at least 6:1, and `line` is at least 3.4:1 on `page` and `card`.

There is no red. A mistake gets a marigold ring and a sentence. The marigold ring has a 2 px `ink` outline, because marigold alone is hard to see on white.

There is one light theme. Dark mode is out of scope, so set `userInterfaceStyle` to `light` in `app.json`.

## Type

Use **Mukta** for Latin and Devanagari. Use **Mukta Malar** if Tamil is added. Bundle the font files with `expo-font`.

| Use | Size and line height | Weight |
|---|---|---|
| Home heading | 34/44 px | 700 |
| Screen title | 26/34 px | 700 |
| Row titles and bar titles | 21/30 px | 600 |
| Companion caption | 21/31 px | 500 |
| Body and controls | 18/27 px | 400 or 600 |
| Smallest text | 16/24 px | 400 |

Use sentence case. Do not use all capitals. Use tabular figures for prices.

## Layout and touch

- Design learner screens at 360 × 740 first. Sizes are density-independent pixels and match CSS pixels on the web. On a wide screen, Home puts its heading and its tasks side by side, up to 1040 px. Secondary and practice screens keep one centred column up to 430 px. The web introduction has its own wider story layout.
- Use a 4 px spacing scale: 4, 8, 12, 16, 24, 32.
- Screen edges have 16 px of padding.
- Corners are 12 px for cards, 18 px for the tiles in Seekho Pay, 10 px for controls, and full for the microphone only. A sheet on Android has 28 px top corners. iOS picks its own.
- Standard buttons are at least 52 px high. Leave 8 px between standalone controls. Contiguous Service Desk rows are at least 72 px high, separated by a thin rule. Use 32 px task pictograms, 24 px standard action icons, and a 64 px Home microphone. Practice uses a labelled mute button.
- Never cover the highlighted control with the companion strip. Scroll the control into view first.
- Do not require a swipe, long press, or double tap.
- Android and iOS use their own navigation bar and back gesture. The web draws the back arrow and title at the top of the column.
- A practice app draws its own title bar and back arrow inside its screens, as real service apps do. The practice bar above and the companion strip below stay still while those screens move.
- On Android and iOS, use native screen transitions, the native Bus or Train sheet, and the platform back gesture. The journey calendar is contained within the practice area so the parent goal bar and companion remain available.
- A sheet rises over the screen it belongs to and is as tall as its contents. It always has a heading and a labelled button to close it, because dragging it down or tapping outside is not obvious. With very large text its choices scroll, and the close button stays in view.
- A pressed control ripples on Android and dims on iOS. On the web it also gets a green outline when the mouse is over it.

## Screens

### Landing

The website introduces Nudge in English with Hindi dialogue and short English meanings.
The opening shows a mother using her phone with her daughter beside her. Links open the practice app. Say which screens work today and label the planned examples.

The landing page opens with Maa’s question beside the family illustration on dark green.
Use cream for the question Maa is afraid to ask and repeat that colour on dark green
for her closing line. Pair Mukta with italic serif emphasis in the English story.
A small waveform connects each translated hint with the caption on the phone.
Keep a direct link to the app above the story. A marigold link leads to the single interactive example, a bus booking.
Choosing a day updates a Hindi caption, its translation and a perforated practice ticket.
A wrong date shows the possible ₹450 loss in indigo. Choosing Saturday straightens
the ticket and turns it green. The example stays local to the page.
The phone moves from the bus date through seat selection and fare review to the completed practice ticket. Keep all three attempts and Maa’s closing quote together. Only then show the illustrated overview of everyday skills and the link to open the app.
Show UPI and train practice without more demos. Label future skills clearly.
Use Hindi inside the phone and English outside it.
Three illustrative attempts show how the companion could step back. The marigold dot follows a curved line from the opening logo to the closing card.
On wide screens the phone frame stays in place while its contents slide up with the
next paragraph. On small screens each phone rises gently into view in reading order.

Scrolling back reverses the story. With reduced motion, without JavaScript or when
the text and screen cannot fit together, show the complete story in reading order.

### Home and Practice

- Title: "Aaj kya seekhein?"
- The chosen language is shown at the top beside a globe. Tapping it opens the list of languages.
- Keep two large labelled tabs at the bottom. Home offers one microphone, a return invitation when available, and three starting points for tickets, sending money and spotting scams. **All lessons** opens the full practice list. Keep the saved cab shortcut under Travel. The tabs stay outside lessons.
- Practice groups all activities by everyday need. Show each as a large row with a picture, a short action label and an arrow. Keep bus and train directly accessible here.
- The first row is "Ticket book karna". It opens a choice of two large buttons, **Bus** and **Train**. On Android and iOS the choice is a sheet over Home, with **Band kijiye** to close it. On the web it is a full page. Going back from the bus or train practice leads to Home on Android and iOS.
- The web ticket page keeps its companion strip. Home explains where audio goes before anyone taps the microphone.
- Keep voice search within reach above the Practice tabs while the list scrolls. Let learners describe what they want in their own words. Show what was heard for confirmation and offer the list if speaking fails.
- Every row can be opened. Do not show percentages, stars or locks.
- Keep **Forget my progress** at the end of Practice and ask once before clearing anything.

### First launch

First ask for the language: Hindi, Marathi or English, each written in its own script. This is the only screen that shows more than one language. The choice is saved on the device. Later, ask what the companion should call the learner, with a default. No sign-in.

### Goal

Show the goal as a short note in large type, such as "Lucknow se Rampur (UP). Shanivaar. ₹500 tak." The button is **Start**. Explain hands-free questions in the learner's language. Web asks for microphone access on this tap and unlocks audio. Phones explain and request access after language selection if permission is undetermined. Refusal leaves practice fully usable.

The practice bar repeats the goal on every later screen, so the learner can refer to it while making choices. Let the goal wrap, and let it scroll within the bar at large text sizes. **Help me more** and **Help me less** arrive with the support levels.

### Practice

Put the fixed route in a light inset with a circle, line, and square. Show the chosen date in full under the route. The calendar button shows the month and year beside a horizontal row of outlined day buttons. Label today and the first day of a new month. Put the full-width search button below the date controls. A right date gets a spoken next action.

Use ruled rows for results and review. Keep the fare close to the action and mark a selected result with a check or another visible indicator. On review, place each **Change** action beside the value it edits. Keep the companion compact with a two-line preview and an expand button for longer guidance. Replay shares the microphone control row. During pretend payment the strip says "Aaram se, koi jaldi nahi" and shows no microphone.

### Seekho Pay home

Laid out like the home page of a real payment app: search bar, banner, four square buttons, balance and past payments, people, and a bottom bar with **Scan QR**. It has no brand's name, logo or pictures. The banner stands still, holds no offer, and is left out on phones shorter than 700 px. Every button that is not needed explains itself. The `/upi` page has the same look, and each button there opens a lesson. Its companion strip says what the page is for, and has **Phir se suniye** and a way to ask for something else.

On `/upi`, **Recharge & bills** has its own card below the balance row. Keep the sample electricity bill above the provider and consumer choices. Show the selected number or connection and plan or billing month alongside the payee and amount at confirmation. Keep each edit action next to the detail it changes.

### Apni Dukaan

Use a fabric-led storefront with a pinned search and cart header. The collection opens into searchable, sortable results, with a two-column photo grid showing prices and rating counts. Reflow to one column at large text sizes. Open the product on tap. Lead with the photo and selectable fabric close-up, and follow it with price, ratings, colours and the store’s policy. Detail rows on both sarees can replay their explanations. An empty search offers spoken help and a clear-search action.

Keep the practice cart when the learner returns to browsing. Use a quantity stepper, a remove action, and labelled saved-address cards. The merchant flow names Cart, Delivery, and Payment. Separate the item subtotal, delivery and order total. Keep the total beside the main action at standard text sizes. At large text sizes the total is in the scrollable content and the footer has room for the action label. Editing on review should return to the relevant control. Keep plum inside the shop and switch to Seekho Pay colours for UPI. See [Shopping UI research](SHOPPING_RESEARCH.md).

### Journey date sheet

Only the practice area dims. The goal and companion stay available. A sheet rises from the bottom of that area and shows one complete month. Dim disabled dates and use labelled month arrows within the booking window. Keep the header and close button visible while the grid scrolls. A day tap closes the sheet and updates the row. Escape, Android Back and the close button dismiss without changing the date. Return focus to the calendar button. Fade instead of sliding with reduced motion.

### What would have happened

Show the wrong ticket, payment, or order as a realistic result. State the cost in one line. If there is no cost, say what goes wrong instead. Then show "Yeh sach mein nahi hua" and **Wapas chalein**.

### Finish

The ticket itself is the finish screen. The companion names one thing the learner did well, using a real event from the attempt. Offer **Ek baar aur, thoda alag** and **Aaj ke liye bas itna**.

## Companion strip states

| State | What the learner sees |
|---|---|
| Quiet | Caption or question invitation and a labelled microphone toggle |
| Speaking | Caption, sound bars beside it, **Phir se suniye** |
| Listening | "Boliye, sun rahe hain", voice bars, small optional **Ho gaya** and prominent **Mute** |
| Thinking | "Ek second", shown only after 400 ms |
| Answer | "Aapne poocha" with the words it heard, the answer, then a return to listening |
| Microphone blocked | How to turn it on, and that practice works without it |
| Not heard | Stay quiet and keep listening |
| Offline | Caption only, with no error code |

The companion has no face. A cartoon child would feel childish, and a realistic face would suggest a real person.

## Motion and sound

- Android slides a new screen in from the right and slides it back out, in about 200 ms. iOS uses its own push and swipe back. Sheets use each platform's own movement.
- The strip opens in 180 ms. Each short explanation is spoken continuously. Its complete caption stays in the existing bounded scroll area; do not animate guessed word timings or move controls during playback.
- The highlight ring pulses twice, then stays still.
- While the companion describes a part of a page, a marigold ring closes in on that part, in its shape, and glows twice. It moves with each beat and stays on the last one. It scrolls the page only when the part is out of view. With reduced motion it fades in and does not glow.
- The web slides practice screens too, in 260 ms, through `slide.web.ts`. Older browsers swap them at once.
- **Wapas chalein** plays one 500 ms backward slide on the web, and the platform's own on a phone. Apart from changing screens and the practice app movements below, it is the only large movement in the app. Nothing bounces.
- With reduced motion turned on, replace every movement with a fade. Screen changes follow the phone's setting, even if it changes while the app is open. On Android, that setting makes a sheet appear at once.
- On a phone, a light vibration confirms choosing a task, choosing Bus or Train, and pressing the microphone. Nothing else vibrates, and it is never the only response to a tap. The web has none.
- Speech is the only sound. There are no error buzzers or celebration sounds.

### Movement inside the practice apps

Practice apps move the way Indian bus, train, UPI, and food apps move, so that the real app feels familiar later. Copy the behaviour, never a brand's look. Compare each app with screen recordings of real apps before calling it done.

| App | Movements to match |
|---|---|
| Bus | Choosing a day fills it in at once. **Search buses** opens the results. The bus list loads as placeholder rows, then fills. A chosen seat fills at once and the fare bar rises from the bottom |
| Train | The train list loads the same way. Tapping a class updates its seat status and fare in place |
| UPI | The PIN screen opens over the payment. Digits become dots. A short "processing" wait leads to a result with a drawn tick |
| Food | **Add** turns into a minus, count, plus control. The cart bar rises from the bottom and its total changes in place |

- Loading is acted, because nothing is fetched. Keep a list under about 700 ms and a payment under about 1.5 seconds.
- The companion comes first. Never start a loading or screen change over its explanation, and never move the control it is pointing at.
- The learner can take as long as they like. No countdowns, moving banners, or offers that slide in.
- With reduced motion turned on, use fades and still placeholders.

## Accessibility

- Everything spoken has a caption, and everything shown as an icon has a label.
- Text can grow to 200% without hiding a control.
- At large accessibility sizes, the pinned goal, screen title, action footer, and companion have bounded scroll areas so the practice screen still has room. Text in these areas and shared action buttons scales up to 200%. Scrollable practice content can follow larger system sizes.
- Never use colour alone to show meaning.
- Announce companion captions to screen readers with a polite live region.
- Stop companion audio when the learner taps the microphone.

When reviewing a new screen, check the phone layout and wider web layout. On supported native targets, check the close and back actions, touch feedback, and an accessibility text size around 200%. In practice, follow a correct choice and one correction. Confirm that the goal can still be read, the highlighted control can be reached, and the companion controls are available.

## On-screen words

- Practice app controls also use the learner's language, such as आगे बढ़िए. The companion mentions the English word that real apps may show. See [Companion](COMPANION.md).
- Companion text and our own buttons use the learner's language, and only that language. Write common words such as ticket and train in the script of that language. All text lives in `src/i18n/strings.ts`.
- A button names what it does. Do not use **OK** or **Submit**.
- On-screen Hindi uses Devanagari. This doc shows it romanised.
