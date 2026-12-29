# Nudge

Imagine your mother booking a bus ticket. She knows the steps, but she hands you the phone. What if she picks Sunday instead of Saturday and loses the fare?

With Nudge, she keeps the phone. She can pick the wrong day, hear why it matters and change it herself. Nothing gets booked.

[**Try Nudge**](https://nudge-helper.vercel.app) · Sarvam Year-End Hackathon · Learn a New Skill

[![Watch the Nudge demo, 2 minutes 33 seconds](docs/images/demo-video.jpg)](https://nudge-helper.vercel.app/demo.mp4)

**[Watch the demo](https://nudge-helper.vercel.app/demo.mp4)** (2:33, English subtitles). Every voice is Sarvam Bulbul, and the family is fictional.

## Try it in one minute

1. Open [the practice screen](https://nudge-helper.vercel.app/home), turn up the volume and choose **English** for these instructions.
2. Choose **Book a ticket** → **Bus**. Start the trip from Lucknow to Rampur.
3. The goal is Saturday. Pick a different day on purpose. If prompted, tap **Search buses**.
4. Listen for the explanation, then choose the Saturday in the yellow ring.

With microphone access, ask “Why does the date matter?” Then ask “Can I still change it?” The companion uses the current screen and recent conversation to answer.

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
| ਪੰਜਾਬੀ · Punjabi | ਕੀ ਮੈਂ ਅਜੇ ਵੀ ਤਾਰੀਖ ਬਦਲ ਸਕਦੀ ਹਾਂ? |

**Coverage in this build.** All ten choices include local screen text, hints and mistake explanations. Hindi, Marathi and English have complete prepared audio. The seven new languages are in preview. Each includes 20 local recordings for the bus introduction, first wrong-day correction, UPI warning and common replies. Other lines use Bulbul on demand. Captions and practice controls keep working if voice is unavailable. The separate demo remains in Hindi with English subtitles.

**Checks on December 29.** A synthetic spoken date question in each new language went through Saaras, the bus screen’s answer logic and Bulbul. These checks verify the audio path. Native-speaker listening reviews, phone microphone checks and parent trials remain open.

## What you can practise

- **Bus** — Pick a date, choose a bus and seat, then check the ticket before paying.
- **Train** — Tell Rampur in Uttar Pradesh from Rampur Hat in West Bengal, then find a confirmed Sleeper berth within budget.
- **UPI** — Check the recipient and amount, spot a fake refund request and practise responding to a caller who asks for a PIN.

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

The practice screens and prepared speech work without a key. For live answers, add `SARVAM_API_KEY=your_key_here` to `.env.local` in the project root and restart the server. Keep the key on the server. Never commit it or give it an `EXPO_PUBLIC_` prefix.

## Safety

All bookings, accounts and payments are simulated. Use only the practice details on screen. Never speak or enter a real PIN, OTP, password or card number. Real apps may look different.

## Limits and what's next

Live questions need a connection. No parent has tested Nudge yet, and no Hindi speaker has approved every line. Next up are listening reviews in all ten languages and a chance for parents to try the app unaided. Food ordering includes six practice attempts, from checking a veg thali to catching a preselected tip. Voice-generated practice apps are still planned.

[MIT licence](LICENSE) · Mukta is licensed under the SIL Open Font License.
