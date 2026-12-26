# Design

This doc defines how the app looks and behaves on screen. Use only the tokens listed here.

## Service Desk

Use a white canvas, clear headings, and straight dividers to group related choices. Home has a slim masthead with a green rule, a reassurance beside a short green line, and one list of large task rows with small pictograms and disclosure arrows. First launch, language settings, and the Bus or Train chooser use the same list treatment.

Inside practice, separate the persistent goal, the practice controls, and the companion with rules and their existing colours. Keep the light inset for journey details, visible borders for selectable controls, and a single visual emphasis for the learner's next action. Receipts, the seat map, the calendar sheet, and the indigo preview keep their own recognizable forms.

The introduction uses the same masthead, paper surfaces, and dividers while keeping its photo and scroll story.

## Main idea: two layers

The learner must always know which part is the practice app and which part is the companion.

- **The practice app** looks like an ordinary Indian service app: white cards, labels in the learner's language, and normal controls. Making it look like a toy would weaken the practice.
- **The companion** sits in a marigold strip at the bottom of the screen. Marigold is used for nothing else, except the dot in the logo, which stands for the companion.
- **"What would have happened"** turns the whole screen indigo. The change tells the learner that this did not happen.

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
| `line` | `#75877F` | Control borders |
| `action` | `#0B6655` | Main buttons and selected items, with white text |
| `action-soft` | `#D5E6E0` | Light parts of the drawn pictures |
| `companion` | `#FFC53D` | Microphone and highlight ring, with `ink` text |
| `companion-soft` | `#FFF0C7` | Companion strip, with `ink` text |
| `whatif` | `#45489B` | "What would have happened" background, with white text |
| `whatif-soft` | `#E9E9FA` | Cards on that screen, with `ink` text |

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

- Design at 360 x 740 first. All sizes in this doc are density-independent pixels, which match CSS pixels on the web. On a wide screen, Home puts its heading and its tasks side by side, up to 1040 px. Every other screen keeps one column of up to 430 px, centred, with no fake phone frame.
- Use a 4 px spacing scale: 4, 8, 12, 16, 24, 32.
- Screen edges have 16 px of padding.
- Corners are 12 px for cards, 10 px for controls, and full for the microphone only. A sheet on Android has 28 px top corners. iOS picks its own.
- Touch targets are at least 52 px high with 8 px between them. The round Home microphone is 64 px. Practice uses a labelled mute button.
- Never cover the highlighted control with the companion strip. Scroll the control into view first.
- Do not require a swipe, long press, or double tap.
- Android and iOS use their own navigation bar and back gesture. The web draws the back arrow and title at the top of the column.
- A practice app draws its own title bar and back arrow inside its screens, as real service apps do. The practice bar above and the companion strip below stay still while those screens move.
- On Android and iOS, use the platform's own screens, sheets, and back gesture. Never draw an imitation in JavaScript.
- A sheet rises over the screen it belongs to and is as tall as its contents. It always has a heading and a labelled button to close it, because dragging it down or tapping outside is not obvious. With very large text its choices scroll, and the close button stays in view.
- A pressed control ripples on Android and dims on iOS. On the web it also gets a green outline when the mouse is over it.

## Screens

### Landing

The website introduces Nudge in English with Hindi dialogue and short English meanings.
The opening shows a mother using her phone with her daughter beside her. Green links
open the app preview. Say which screens work today and label the planned examples.

The text scrolls normally. On wide screens a phone stays alongside the text and switches
between a bus date, a train station, a UPI amount and a food order. Use Hindi inside the
phone and English outside it. An indigo ticket shows what the wrong day could cost.
Three attempts show the companion stepping back. The logo dot tips the card at the end.

Scrolling back reverses the story. With reduced motion, without JavaScript or when
the text and screen cannot fit together, show the complete story in reading order.

### Home

- Title: "Aaj kya seekhein?"
- The chosen language is shown at the top beside a globe. Tapping it opens the list of languages.
- One large row for each practice entry. Each row has a small drawn picture from `src/components/art.tsx`, a name, a plain line such as "Ghar ka khana mangwana", and a disclosure arrow.
- The first row is "Ticket book karna". It opens a choice of two large buttons, **Bus** and **Train**. On Android and iOS the choice is a sheet over Home, with **Band kijiye** to close it. On the web it is a full page. Going back from the bus or train practice leads to Home on Android and iOS.
- The companion strip stays at the bottom with **Kuch aur seekhna hai?** and a microphone. The Bus and Train page on the web shows it too. The sheet does not, because Home and its strip are right behind it.
- Every row can be opened. Show "Pichli baar yahan the" on the latest one. Do not show percentages, stars, or locks.
- A small settings row at the bottom holds the name and **Start fresh**. **Start fresh** asks once before it deletes anything.

### First launch

First ask for the language: Hindi, Marathi or English, each written in its own script. This is the only screen that shows more than one language. The choice is saved on the device. Later, ask what the companion should call the learner, with a default. No sign-in.

### Goal

Show the goal as a short note in large type, such as "Lucknow se Rampur (UP). Shanivaar. ₹500 tak." The button is **Start**. Explain hands-free questions in the learner's language. Web asks for microphone access on this tap and unlocks audio. Phones explain and request access after language selection if permission is undetermined. Refusal leaves practice fully usable.

The practice bar repeats the goal in one line on every later screen, so the learner never has to remember it. **Help me more** and **Help me less** arrive with the support levels.

### Practice

Follow the layout above. When the companion is silent, its strip shrinks to one row. During the pretend payment that row says "Aaram se, koi jaldi nahi" and has no microphone. The search card shows the fixed route with a circle, line and square. Below it, the chosen date is written in full. The calendar button shows the month and year beside a horizontal row of day buttons. Label today and the first day of a new month. The full-width search button stays inside the card. A right date gets a spoken next action. With very large text the words stop at about a quarter of the screen and scroll.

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
- The web slides practice screens too, in 260 ms, through `slide.web.ts`. Older browsers swap them at once.
- **Wapas chalein** plays one 500 ms backward slide on the web, and the platform's own on a phone. Apart from changing screens and the practice app movements below, it is the only large movement in the app. Nothing bounces.
- With reduced motion turned on, replace every movement with a fade. Screen changes follow the phone's setting, even if it changes while the app is open. On Android, that setting makes a sheet appear at once.
- On a phone, a light vibration confirms choosing a task, choosing Bus or Train, and pressing the microphone. Nothing else vibrates, and it is never the only response to a tap. The web has none.
- Speech is the only sound. There are no error buzzers or celebration sounds.

### Movement inside the practice apps

Practice apps move the way Indian bus, train, UPI, and food apps move, so that the real app feels familiar later. Copy the behaviour, never a brand's look. Compare each app with screen recordings of real apps before calling it done.

| App | Movements to match |
|---|---|
| Bus | Choosing a day fills it in at once. **Search buses** opens the results. The bus list loads as grey placeholder cards, then fills. A chosen seat fills at once and the fare bar rises from the bottom |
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

## On-screen words

- Practice app controls also use the learner's language, such as आगे बढ़िए. The companion mentions the English word that real apps may show. See [Companion](COMPANION.md).
- Companion text and our own buttons use the learner's language, and only that language. Write common words such as ticket and train in the script of that language. All text lives in `src/i18n/strings.ts`.
- A button names what it does. Do not use **OK** or **Submit**.
- On-screen Hindi uses Devanagari. This doc shows it romanised.
