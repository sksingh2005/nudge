# Design

Design for someone using a smartphone service for the first time. Assume no knowledge of app icons, payment terms or gestures. Explain consequences before they matter.

Use this guide for every learner screen on native and web. [Theme](../src/theme.ts) owns colour, type, spacing and layout. Keep text in all eleven languages and update this guide when a shared pattern changes.

## Shared interaction principles

- Give each screen one decision. Start with a short question or instruction. Name the action in familiar words and put the picture next to its label. The whole picture and label form one touch target.
- For a small set of recognisable activities, use the Home picture menu. For choices that need comparison, such as fares, stations or languages, use a single column of rows. Keep the same order when switching layouts.
- Put secondary choices behind a labelled control. Keep every lesson available without prerequisites, microphone access or a network round trip. Show instructions where the learner needs them. Explain recording before it starts.
- Keep the companion in a predictable position, with one way to ask for help per screen. Pair every spoken correction with a caption. Explain the specific effect of the tap and give the learner a way to correct it or leave.
- Provide immediate pressed feedback and explicit Back or Close controls. Never depend on colour, sound, a timed gesture or an icon alone. Preserve the learner's place when they return from a choice.
- Use a warm paper surface, dark ink and green actions for Nudge's own menus. Keep the sun and marigold microphone associated with the companion. Use the practice bar and companion strip inside simulations. The simulated services retain their own visual conventions.

### Research behind the choices

[Apple Assistive Access](https://support.apple.com/guide/assistive-access-iphone/choose-the-screen-layout-dev683243feb/27/ios/27) offers image grids and readable rows. [W3C cognitive accessibility guidance](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o1p07-icons-used/) pairs familiar icons with labels. [Duolingo Practice](https://blog.duolingo.com/guide-to-duolingo-practice-hub/) lets people choose a skill directly. Nudge adapts those patterns. The six visible choices, colours and size thresholds are design decisions to check with learners.

## Service Desk for detailed choices

Use a white canvas, a clear heading, a shared left edge and thin rules for languages, names, ticket types and detailed forms.

Use a light inset for information the learner needs to refer to while making a choice, such as a route, a seat map, or a fare. Give the main action on each step the solid green button. Use outlines for secondary buttons and underlined text for actions such as changing a value on review. Keep dividers and outlines flat. Shadows, gradients, decorative badges, and promotional banners fall outside this visual style.

| When adding | Start from |
|---|---|
| A picture menu | [Home](../src/screens/home/index.tsx) and [lesson illustrations](../src/components/lesson-art.tsx) |
| A detailed list or destination link | [task rows](../src/components/task-row.tsx), and [shared list styles](../src/components/service-list.ts) |
| A set of choices | [Language choices](../src/components/language-list.tsx) for settings, or [station and passenger choices](../src/screens/practice/steps/choose.tsx) inside practice |
| A practice step | [Step layout](../src/screens/practice/step-screen.tsx), [goal bar](../src/screens/practice/practice-bar.tsx), and [companion strip](../src/screens/practice/practice-strip.tsx) |
| A review or receipt | [Booking review](../src/screens/practice/steps/review.tsx) and [practice ticket](../src/screens/practice/ticket-card.tsx) |
| A button or text treatment | [Shared button](../src/components/button.tsx) and [app text](../src/components/app-text.tsx) |

Keep food in the same visual system as bus and train. Seekho Pay uses blue buttons, a grey page and white cards. Apni Dukaan uses plum actions, warm paper and its own fabric photography. The practice, companion, and consequence areas keep their own colour roles across all tasks.

## Main idea: two layers

The learner must always know which part is the practice app and which part is the companion.

- **The practice app** uses a white service screen with labels in the learner's language and familiar controls. The light practice bar keeps the goal and Close in reach during choices.
- **The companion** sits in a marigold strip below the practice controls. Reserve marigold for the companion, the control it points to, and the logo dot that represents it.
- **"What would have happened"** turns the practice area indigo. That area shows the possible result while the goal bar and companion stay familiar.

```text
+------------------------------+
| Journey goal                X|  practice bar, always visible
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
| `paper`, `tool` | `#FFFEFA`, `#F2F5EE` | Home and its header controls |
| `voice`, `voiceHint` | `#075747`, `#E0F4EC` | Home voice button and example |
| `lessonColors` | sky, mint, violet, peach, coral, lemon | Picture surfaces with a matching 3 px lower edge. Keep these colours out of status and warning messages. |
| `page` | `#F1F5F3` | Inset fields and alternate paper surfaces |
| `card` | `#FFFFFF` | Main canvas and white surfaces |
| `ink` | `#17302B` | Main text |
| `muted` | `#4A615B` | Secondary text |
| `line` | `#75877F` | Control outlines and ruled lists |
| `action` | `#0B6655` | Primary buttons and filled selections with white text. Also used for links, icons, and the masthead rule |
| `actionSoft` | `#D5E6E0` | Selected row fill, quiet dividers, and light parts of pictograms |
| `pay` | `#0F56B3` | Buttons, tiles and links inside Seekho Pay, with white text. The tick stays `action`, because the companion calls it green |
| `pay-soft`, `pay-hill` | `#DCE9FA`, `#A9C9EE` | Map accents |
| `faces` | Brown, purple, teal, rose | Circles behind the first letter of a person's name, with white text |
| `companion` | `#FFC53D` | Microphone and highlight ring, with `ink` text |
| `companionSoft` | `#FFF0C7` | Companion strip, with `ink` text |
| `whatIf` | `#45489B` | "What would have happened" background, with white text |
| `whatIfSoft` | `#E9E9FA` | Receipt on that screen, with `ink` text |

Measured contrast: every text pair above is at least 6:1, and `line` is at least 3.4:1 on `page` and `card`.

Never use red to signal a mistake. A mistake gets a marigold ring and a sentence. The marigold ring has a 2 px `ink` outline, because marigold alone is hard to see on white.

There is one light theme. Dark mode is out of scope, so set `userInterfaceStyle` to `light` in `app.json`.

## Type

Use **Mukta** for Latin and Devanagari. [Script fonts](../src/script-fonts.ts) gives the other eight languages a matching regular, semibold and bold: Mukta Malar (Tamil), Mukta Mahee (Punjabi), and Anek for Telugu, Bengali, Kannada, Malayalam, Gujarati and Odia. Do not use Mukta Vaani: it splits Gujarati joined letters when the text is tagged as Gujarati. Only the chosen language's files load. Keep the sizes below for every script. Use weight and spacing for emphasis, and leave extra size to **A+** and the phone's own setting.

| Use | Size and line height | Weight |
|---|---|---|
| Home heading | 31/37 px on the web, 34/44 px with larger text. Phones use the screen title size | 700 |
| Screen title | 26/34 px | 700 |
| Row titles and bar titles | 21/30 px | 600 |
| Companion caption | 21/31 px | 500 |
| Body and controls | 18/27 px | 400 or 600 |
| Smallest text | 16/24 px | 400 |

Use sentence case. Do not use all capitals. Use tabular figures for prices.

## Layout and touch

- Design learner screens at 360 × 740 first. Sizes are density-independent pixels and match CSS pixels on the web. On wide screens centre Home in a column up to 680 px wide. Secondary and practice screens keep one centred column up to 430 px. The web introduction has its own wider story layout.
- Use a 4 px spacing scale: 4, 8, 12, 16, 24, 32.
- Screen edges have 16 px of padding.
- Corners are 12 px for cards, 18 px for the tiles in Seekho Pay, 10 px for controls, 21 px for lesson tiles and the Home voice button, and full for the microphone only. A sheet on Android has 28 px top corners. iOS picks its own.
- Standard buttons are at least 52 px high. Leave 8 px between standalone controls. Contiguous Service Desk rows are at least 72 px high, separated by a thin rule. Use 32 px task pictograms, 24 px standard action icons, and a 52 px Home microphone. Practice uses a labelled mute button.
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

- On Android and iOS, keep the Home toolbar above the scrolling lessons. At large text sizes or narrow widths, keep the mark and hide the wordmark. All lessons, My learning path and Practise tapping each use one native navigation bar with a localized title and the platform Back control. Do not repeat the Home toolbar or title below it. Keep the existing web controls in the page.
- Place the Nudge mark, text size and language controls above one short question and the companion sun. Omit the money reassurance from Home in every language. Keep payment safeguards at the relevant steps.
- On Android and iOS, put one suggested lesson above the tiles in a white card: its picture, one spoken and captioned line, its name, and one solid button. The picture, words and button form one touch target, with the labelled replay button below them. Put My learning path and **More lessons** directly under that card as two equal white buttons, each an icon with its label. Never leave them below the tiles. Phone picture tiles have no lower edge. The web keeps its invitation, suggestion and path link above the tiles. On the path, show recent practice history in words. Practise tapping uses a checkmark, a spoken line and a caption to explain selection and changing one’s mind.
- Show tickets, UPI, scam recognition, shopping, food and cabs in that order. Each tile has a 96 px wide illustration and a short, wrapping label. Use 12 px gaps. Keep the sun decorative. The first tile opens the existing Bus or Train choice.
- Use two columns on phones and three starting at 680 px. Below 340 px, at a system font scale of 1.3 or higher, or with **A+**, switch to one column with 68 px pictures. Save **A+** across visits and enlarge shared text in lessons. **A−** restores normal sizing without overriding system preferences.
- **More lessons** opens the grouped All lessons catalogue with direct bus and train choices, Maps, the saved cab shortcut under Travel, and progress settings with confirmation before clearing. Use Back to return to Home. Keep the one-minute demo available there. Keep the demo on the welcome screen too.
- Keep the green **Choose by voice** button below the scroll area. A tap opens a closable panel with an example and a privacy notice. Only **Start speaking** requests the microphone. Retain confirmation, cancellation, retry and the option to browse if speech fails. Do not add another microphone to Home.
- Offer returning learners a captioned invitation based on saved practice. Confirm before clearing local progress. Avoid scores, streaks and locks.

### First launch

First show all eleven languages in one scrolling list. Each row has a native name and a short invitation in the same script. A checkmark shows the current choice. This is the only screen that shows more than one language. The choice is saved on the device. Later, ask what the companion should call the learner, with a default. No sign-in.

### Goal

Show the goal as a short note in large type, such as "Lucknow se Rampur (UP). Shanivaar. ₹500 tak." The button is **Start**. Explain hands-free questions in the learner's language. Web asks for microphone access on this tap and unlocks audio. Phones explain and request access after language selection if permission is undetermined. Refusal leaves practice fully usable.

The practice bar repeats the goal during choices, so the learner can refer to it while making choices. Let the goal wrap, and let it scroll within the bar at large text sizes. **Help me more** and **Help me less** arrive with the support levels.

### Practice

Put the fixed route in a light inset with a circle, line, and square. Show the chosen date in full under the route. The calendar button shows the month and year beside a horizontal row of outlined day buttons. Label today and the first day of a new month. Put the full-width search button below the date controls. A right date gets a spoken next action.

Use ruled rows for results and review. Keep the fare close to the action and mark a selected result with a check or another visible indicator. On review, place each **Change** action beside the value it edits. Keep the companion compact with a two-line preview and an expand button for longer guidance. Replay shares the microphone control row. During pretend payment the strip says "Aaram se, koi jaldi nahi" and shows no microphone.

### Seekho Pay home

Laid out like the home page of a real payment app: search bar, four square buttons, balance and past payments, people, and a bottom bar with **Scan QR**. It has no brand's name, logo or pictures. Every button that is not needed explains itself. The `/upi` page has the same look, and each button there opens a lesson. Its companion strip says what the page is for, and has **Phir se suniye** and a way to ask for something else.

On `/upi`, **Recharge & bills** has its own card below the balance row. Keep the sample electricity bill above the provider and consumer choices. Show the selected number or connection and plan or billing month alongside the payee and amount at confirmation. Keep each edit action next to the detail it changes.

### Apni Dukaan

Use Apni Dukaan’s plum header and a pinned search field above a ruled list. Each photo row shows the name, colours, price, ratings, delivery time and payment options. Show suggestions when searching. Open a product directly and toggle the full image and fabric crop on tap. Keep the price, fabric and named swatches near the photo. Retain the five spoken facts on both products. Silk is for comparison only.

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

Before shipping, review all eleven languages, short and tall phones, text enlargement, voice refusal, return navigation and the offline path. Check that pinned controls leave the last item reachable.

When reviewing a new screen, check the phone layout and wider web layout. On supported native targets, check the close and back actions, touch feedback, and an accessibility text size around 200%. In practice, follow a correct choice and one correction. Confirm that the goal can still be read, the highlighted control can be reached, and the companion controls are available.

## On-screen words

- Practice app controls also use the learner's language, such as आगे बढ़िए. The companion mentions the English word that real apps may show. See [Companion](COMPANION.md).
- Companion text and our own buttons use the learner's language, and only that language. Write common words such as ticket and train in the script of that language. Screen strings and translation catalogs live in `src/i18n/`. Recipe text uses the same catalogs.
- A button names what it does. Do not use **OK** or **Submit**.
- On-screen Hindi uses Devanagari. This doc shows it romanised.

## Compact ticket booking

Use Timetable B from the [ticket comparison](ticket/comparison.png). Pair a sky bus or peach train illustration with a large text row in the sheet. Use white text on the voice green bus header and plum rail header. Keep the practice goal above it. One decision per screen, with the next action immediately above the companion. The payment app keeps its own blue identity.

Use a connected origin and destination, date shortcuts and a calendar sharing one choice. Keep times, prices and availability aligned in ruled rows. Mark selection with a tick or radio as well as colour. In rail results keep fare and availability with each class, wrap to a column at large text, and explain WL beside the affected service. Number seats from the driver's end, mark the windows, separate pairs with an aisle, and explain occupied taps. Keep the specific seat or assigned berth and the practice warning on the final ticket. No live data, ads, timers or new motion effects.
