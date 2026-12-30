# Nudge

Imagine your mother booking a bus ticket. She knows the steps, but she hands you the phone. What if she picks Sunday instead of Saturday and loses the fare?

With Nudge, she keeps the phone. She can pick the wrong day, hear why it matters and change it herself. Nothing gets booked.

[**Try Nudge**](https://nudge-helper.vercel.app) · Sarvam Year-End Hackathon · Learn a New Skill

**On Android?** [Download the app](https://github.com/sksingh2005/nudge/releases/latest/download/nudge-android.apk) (92 MB). Hindi lessons work without internet. Marathi and English voices download as you use them and stay on the phone.

[![Watch the Nudge demo, 3 minutes 59 seconds](docs/images/demo-video.jpg)](https://nudge-helper.vercel.app/demo.mp4)

**[Watch the demo](https://nudge-helper.vercel.app/demo.mp4)** (3:59, English subtitles). Every voice is Sarvam Bulbul. The people and the calls are fictional.

## Try it in one minute

1. Open [the practice screen](https://nudge-helper.vercel.app/home), turn up the volume and choose **English** for these instructions.
2. Choose **Book a ticket** → **Bus**. Start the trip from Lucknow to Rampur.
3. The goal is Saturday. Pick a different day on purpose. If prompted, tap **Search buses**.
4. Listen for the explanation, then choose the Saturday in the yellow ring.

With microphone access, ask “Why does the date matter?” Then ask “Can I still change it?” The companion uses the current screen and recent conversation to answer.

## When Maa took the lead

Six people have tried Nudge. We showed the first two how to get started in Hindi. Then Maa introduced Nudge to four friends. She told us all four got started on their own.

Maa told us her friends liked hearing a voice at every step and being able to ask a question whenever they got stuck. **After one or two tries, they were playing it like a game.** [Read the full story](docs/SUBMISSION.md#who-has-tried-it).

## For someone new to touchscreens

Open **My learning path → Practise tapping**. Touch the bus, then the train. The checkmark moves and the companion explains that a choice can be changed. No ticket is booked. The learner can then open a practice lesson for the picture they chose.

Home suggests one lesson at a time. The path groups travel, money and everyday tasks. After a correction, Nudge offers another try. After a clean finish, it suggests an untried lesson in the same group when possible. Every lesson stays open. A recent session only gets the label **You did this on your own** if the learner started independently, finished and needed neither corrections nor help.

Choose **Speak slowly** before choosing a name, or change it in language settings. **A+** enlarges shared app text and remembers the choice on this device.

| Choose a lesson | Change a choice with larger text |
| --- | --- |
| ![Hindi learning path with open travel lessons](docs/images/learning-path.png) | ![A checkmark moves from bus to train](docs/images/tap-practice.png) |

## Try another language

Choose a language on first launch or tap its name on Home. Pick how you would like to be addressed. In the bus lesson, choose Sunday for a Saturday trip. Listen for the day you picked and the chance to change it. You can also ask these questions aloud.

| Language | Try asking whether you can change the date |
| --- | --- |
| हिन्दी · Hindi | क्या मैं अभी तारीख बदल सकती हूँ? |
| मराठी · Marathi | अजून तारीख बदलता येईल का? |
| English · India | Can I still change the date? |
| தமிழ் · Tamil | தேதியை இன்னும் மாத்த முடியுமா? |
| తెలుగు · Telugu | ఇంకా తేదీ మార్చుకోవచ్చా? |
| বাংলা · Bengali | তারিখটা এখনও বদলানো যাবে? |
| ಕನ್ನಡ · Kannada | ಇನ್ನೂ ದಿನಾಂಕ ಬದಲಿಸಬಹುದಾ? |
| മലയാളം · Malayalam | ഇനിയും തീയതി മാറ്റാമോ? |
| ગુજરાતી · Gujarati | હજી તારીખ બદલી શકાય? |
| ଓଡ଼ିଆ · Odia | ମୁଁ ଏବେ ବି ତାରିଖ ବଦଳାଇ ପାରିବି କି? |
| ਪੰਜਾਬੀ · Punjabi | ਕੀ ਮੈਂ ਅਜੇ ਵੀ ਤਾਰੀਖ ਬਦਲ ਸਕਦੀ ਹਾਂ? |

**Coverage in this build.** All eleven choices include local screen text, hints and mistake explanations. Hindi, Marathi and English have complete prepared audio. The eight added languages are in preview. Each includes 23 local recordings for tapping practice, the bus introduction, first wrong-day correction, UPI warning and common replies. Other lines use Bulbul on demand. Captions and practice controls keep working if voice is unavailable. The separate demo remains in Hindi with English subtitles.

**Checks on December 29.** A synthetic spoken date question in each preview language went through Saaras, the bus screen’s answer logic and Bulbul. These checks verify the audio path. Native-speaker listening reviews, phone microphone checks and parent trials remain open.

## What you can practise

- **Bus** — Pick a date, choose a bus and seat, then check the ticket before paying.
- **Train** — Tell Rampur in Uttar Pradesh from Rampur Hat in West Bengal, then find a confirmed Sleeper berth within budget.
- **Cab, clinic and gas cylinder** — Compare fares, book a clinic visit or order a refill.
- **UPI** — Check the recipient and amount, spot a fake refund request and practise responding to a caller who asks for a PIN. Mobile recharge and electricity bills use the same practice payment app.
- **Shopping and food** — Check the item, quantity, address and total before placing a pretend order. Food ordering includes six practice attempts, from checking a veg thali to catching a preselected tip.
- **Maps** — Share a location, stop sharing early and compare routes on a fictional map.
- **Spot a scam** — Learn “Stop, Think, Take Action” and work through 30 fictional messages and calls, with real help one tap away.

You can also say what you want to practise. Nudge shows what it heard, then opens the matching lesson after you confirm.

| Choose a practice | Fix a bus date | Spot a UPI scam |
| --- | --- | --- |
| ![Nudge home screen](docs/images/home.png) | ![The companion explains the wrong travel day](docs/images/bus-mistake.png) | ![A simulated UPI scam](docs/images/upi-scam.png) |

## How Nudge uses Sarvam

Code compares each choice with the task. When a date is wrong, the app already knows which day the learner chose and which day they need. The companion can explain that specific mistake.

- **Document AI** extracts the provider, consumer number, month, amount and due date from a [fictional bill](scripts/sample-bill.png). **Sarvam Translate** prepares Hindi and Marathi bill labels and supplied draft screen translations for the [language catalogs](src/i18n). Sarvam 105B helped adapt prepared guidance to conversational speech. The [preparation script](scripts/prepare-bill.mjs) checks the extracted facts against the recorded lesson before updating the offline bill. Open Seekho Pay → Electricity bill to compare the bill with the saved connections.
- **Dictate** lets learners practise leaving a delivery note. In Order food → Delivery address, tap **Say a note**, speak either example, then check the result before adding it. Both lines also work by touch.
- **Saaras v4** transcribes spoken questions.
- **Sarvam Prism** identifies the learner’s intent, including whether they might be reporting real fraud.
- **Sarvam 105B Conversations** on **Token Factory** uses screen facts rebuilt on the server and recent conversation to answer questions and give guidance. The server checks replies before sending them for speech.
- **Sarvam 105B** matches a spoken request on Home to one of the ready lessons. For a cab it also proposes fictional fares, which code checks before building the screens.
- **Bulbul v4 Flash** speaks the reply. The server streams live speech, and prepared recordings keep practice usable when the service is slow or unavailable.

See the [API routes](src/app/api), [Sarvam calls](src/server/sarvam.ts) and [voice settings](src/audio/spoken.ts).

## Run locally

Use Node.js 24 and pnpm. The Expo app shares one TypeScript codebase across web, Android and iOS.

~~~sh
git clone https://github.com/sksingh2005/nudge.git
cd nudge
pnpm install
pnpm web
~~~

Open [localhost:8081](http://localhost:8081). For Expo Go, run `pnpm start` and scan the QR code.

The ready lessons, captions and bundled recordings work without a key. For live answers and on-demand speech in the eight preview languages, add `SARVAM_API_KEY=your_key_here` to `.env.local` in the project root and restart the server. Keep the key on the server. Never commit it or give it an `EXPO_PUBLIC_` prefix.

## Safety

All bookings, accounts and payments are simulated. Use only the practice details on screen. Never speak or enter a real PIN, OTP, password or card number. Real apps may look different.

## What's next

We want to watch how parents use the one-minute demo and invite native speakers to review the guidance in all eleven languages.

Live questions need an internet connection. A voice request opens an existing lesson. We plan to let learners request entirely new practice apps too.

[MIT licence](LICENSE) · Mukta is licensed under the SIL Open Font License.
