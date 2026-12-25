import { Art } from '@/components/art';

import s from './landing.module.css';

const tasks = [
  {
    picture: 'bus', title: 'बस का टिकट', goal: 'शनिवार, 26 दिसंबर की बस चुनिए', button: 'सीट चुनें',
    heading: 'She keeps the phone in her hands.',
    story: 'She taps Sunday instead of Saturday. Like a son or daughter beside her, Nudge will point out the date and let her change it herself.',
    hindi: 'आपने 27 तारीख चुनी है। हमें शनिवार को जाना है। कोई बात नहीं, 26 पर दबाइए।',
    english: 'You picked the 27th. We’re going on Saturday. That’s okay, tap 26.',
    result: 'Saturday, 26 December',
  },
  {
    picture: 'train', title: 'ट्रेन का टिकट', goal: 'उत्तर प्रदेश वाला रामपुर चुनिए', button: 'ट्रेन देखें',
    heading: 'Two stations sound almost the same.',
    story: 'Rampur Hat comes up first. A reminder to check the state will help her spot the difference before she books.',
    hindi: 'रामपुर हाट पश्चिम बंगाल में है। हमें उत्तर प्रदेश जाना है। नीचे रामपुर चुनिए।',
    english: 'Rampur Hat is in West Bengal. We need Uttar Pradesh. Choose Rampur below.',
    result: 'Rampur, Uttar Pradesh',
  },
  {
    picture: 'upi', title: 'यूपीआई भुगतान', goal: 'किराने के लिए ₹250 देने हैं', button: 'आगे बढ़ें',
    heading: 'One extra zero changes everything.',
    story: 'Her bill is ₹250, but the amount says ₹2,500. She’ll get to catch that extra zero without losing a rupee.',
    hindi: 'यहाँ 2,500 रुपये लिखे हैं। बिल 250 रुपये का है। रकम पर दबाकर आखिरी शून्य हटाइए।',
    english: 'The amount says ₹2,500. The bill is ₹250. Tap the amount and remove the last zero.',
    result: '₹250 for groceries',
  },
  {
    picture: 'food', title: 'खाना मँगवाना', goal: 'दो शाकाहारी थालियाँ मँगाइए', button: 'ऑर्डर देखें',
    heading: 'Dinner for two. A cart for three.',
    story: 'There’s an extra thali in her order. A hint will show her how to take just one out without starting over.',
    hindi: 'यहाँ तीन थालियाँ हैं। हमें दो चाहिए। एक कम करने के लिए माइनस दबाइए।',
    english: 'There are three thalis here. We need two. Tap minus once to take one out.',
    result: 'Two veg thalis · ₹240',
  },
] as const;

type Task = typeof tasks[number];

function Dates() {
  return (
    <div className={s.dates}>
      <span>Fri<b>25</b></span>
      <span className={s.right}>Sat<b>26</b></span>
      <span className={s.wrong}>Sun<b>27</b></span>
      <span>Mon<b>28</b></span>
    </div>
  );
}

function Choices({ picture }: Pick<Task, 'picture'>) {
  switch (picture) {
    case 'bus': return (
      <>
        <div className={s.panel}>
          <strong>लखनऊ → रामपुर</strong>
          <p>दिसंबर 2026</p>
          <div className={s.week}>
            {['बु', 'गु', 'शु', 'श', 'र', 'सो', 'मं'].map((day, i) =>
              <span key={day} className={i === 3 ? s.right : i === 4 ? s.wrong : undefined}>{day}<b>{23 + i}</b></span>)}
          </div>
        </div>
        <b>उपलब्ध बसें</b>
        {['07:00 → 12:30', '10:15 → 16:00'].map((time, i) =>
          <div className={s.row} key={time}>
            <div>{time}<small>{i ? 'साधारण बस · 8 सीटें' : 'एसी बस · 12 सीटें'}</small></div>
            <b>{i ? '₹350' : '₹450'}</b>
          </div>)}
      </>
    );
    case 'train': return (
      <>
        <div className={s.panel}>कहाँ से<strong>लखनऊ</strong>कहाँ तक<strong>रामपुर</strong></div>
        <b>मिलते-जुलते स्टेशन</b>
        <div className={`${s.row} ${s.wrong}`}>रामपुर हाट <span>पश्चिम बंगाल</span></div>
        <div className={`${s.row} ${s.right}`}>रामपुर <span>उत्तर प्रदेश</span></div>
        <div className={s.row}>रामपुर घाट <span>असम</span></div>
      </>
    );
    case 'upi': return (
      <>
        <div className={s.payee}>शर्मा किराना स्टोर<small>दुकान पर भुगतान</small></div>
        <div className={`${s.amount} ${s.right}`}><span className={s.value} data-choice="₹2,500" data-fixed="₹250" /></div>
        <div className={s.keys}>{[1,2,3,4,5,6,7,8,9,'.',0,'⌫'].map(key => <span key={key}>{key}</span>)}</div>
      </>
    );
    case 'food': return (
      <>
        <div className={s.row}>घर पर डिलीवरी <span>30 मिनट</span></div>
        <b>आपकी टोकरी</b>
        <div className={s.row}>
          <div>शाकाहारी थाली<small>₹120 प्रति थाली</small></div>
          <div className={s.quantity}><span className={s.right}>−</span>
            <span className={s.value} data-choice="3" data-fixed="2" /><span>+</span></div>
        </div>
        <div className={s.row}>कुल रकम <b className={s.value} data-choice="₹360" data-fixed="₹240" /></div>
        <b>साथ में कुछ और?</b>
        <div className={s.row}>रायता · ₹30 <span>+ जोड़ें</span></div>
        <div className={s.row}>सलाद · ₹40 <span>+ जोड़ें</span></div>
      </>
    );
  }
}

function Phone({ task }: { task: Task }) {
  return (
    <div className={s.device} aria-hidden="true" lang="hi">
      <div className={s.phone}>
        <div className={s.screen}>
          <div className={s.bar}>9:41
            <svg viewBox="0 0 48 14" fill="currentColor">
              <path d="M0 12V9h2v3zm4 0V7h2v5zm4 0V4h2v8zm4 0V1h2v11zM16 4Q22 -1 28 4L22 12Z"/>
              <rect x="31" y="2" width="15" height="10" rx="2" fill="none" stroke="currentColor"/>
              <path d="M33 4h11v6H33zM47 5h1v4h-1z"/>
            </svg>
          </div>
          <div className={s.trip}>← {task.title}<Art picture={task.picture} size={38} /></div>
          <div className={s.goal}>अभ्यास · {task.goal}</div>
          <div className={s.app}><Choices picture={task.picture} /></div>
          <div className={s.next}>{task.button} →</div>
          <div className={s.voice}>
            <b>▮ı▮ı &nbsp; साथ में सीखें</b>
            <div>{task.hindi}</div>
            <div>✓ आपने खुद बदल लिया।</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Story() {
  return (
    <>
      <section className={s.deck} id="examples" aria-label="Design examples">
        {tasks.map(task => (
          <article key={task.picture} data-scene className={s.scene}>
            <div className={s.copy}>
              <div className={s.label}>
                <Art picture={task.picture} size={40} />
                <span>{task.picture === 'upi' ? 'UPI' : task.picture} practice · Design preview</span>
              </div>
              <h2>{task.heading}</h2>
              <p>{task.story}</p>
              <blockquote>“{task.english}”</blockquote>
            </div>
            <Phone task={task} />
          </article>
        ))}
      </section>
      <section className={s.chapter} data-chapter="whatif">
          <div className={s.whatif}>
            <h2>What if she’d booked Sunday?</h2>
            <div className={s.ticket}>
              <div>Lucknow → Rampur</div>
              <div>Sunday, 27 December <strong>₹450</strong></div>
            </div>
            <p>She could have lost the ₹450 fare.</p>
            <h3 lang="hi">यह सच में नहीं हुआ।</h3>
            <p>Nothing was booked. No money left her account.</p>
          </div>
          <div className={s.safe}>
            <Art picture="bus" size={96} />
            <h2>Back to Saturday.</h2>
            <p>She’ll go back to the date, keeping everything else she got right.</p>
            <div className={s.correct}><Dates /></div>
          </div>
      </section>
      <section className={s.chapter} data-chapter="practice">
        <div className={s.pin}>
          <div className={s.practice}>
            <h2>A little less help each time.</h2>
            <p>Each trip will change a little. As she grows more confident, the companion will step back.</p>
            <div className={s.attempts}>
              {['Travel on Saturday', 'Travel on Friday', 'Travel on Monday'].map((goal, index) => (
                <div key={goal} className={s.attempt} data-attempt>
                  <strong>Attempt {index + 1}</strong>
                  <div>{goal}</div>
                  <Dates />
                  <div className={s.help}>
                    {index === 0 && <span lang="hi">शनिवार को जाना है। 26 पर दबाइए।</span>}
                    {index === 1 && <span lang="hi">ज़रा दिन देखिए।</span>}
                    {index === 2 && '✓'}
                  </div>
                  <p>{['“We’re going on Saturday. Tap 26.”', '“Take a look at the day.”', 'She picks Monday on her own.'][index]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}


