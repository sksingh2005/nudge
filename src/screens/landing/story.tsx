import { useRef, useState, type ReactNode } from 'react';

import { Art } from '@/components/art';

import s from './landing.module.css';

const chapters = [
  {
    picture: 'bus', title: 'बस का टिकट', goal: 'शनिवार, 26 दिसंबर की बस चुनिए', button: 'सीट चुनें',
    heading: <>She keeps the phone <em>in her hands.</em></>,
    story: 'When Maa picks Sunday, Nudge points to Saturday. She can change the date herself without entering her route again.',
    hindi: 'आपने 27 तारीख चुनी है। हमें शनिवार को जाना है। कोई बात नहीं, 26 पर दबाइए।',
    english: 'You picked the 27th. We’re going on Saturday. That’s okay, tap 26.',
  },
  {
    picture: 'seat', title: 'सीट चुनिए', goal: 'खिड़की के पास एक सीट चुनिए', button: 'आगे बढ़ें',
    heading: <>A <em>window seat</em> for the ride home.</>,
    story: 'Maa chooses the 7 am bus. She wants to sit by the window, so Nudge helps her read the seat map.',
    hindi: 'सीट 5 खिड़की के पास है। बीच में चलने का रास्ता है।',
    english: 'Seat 5 is by the window. The gap down the middle is the aisle.',
  },
  {
    picture: 'review', title: 'टिकट जाँचिए', goal: 'किराया ₹500 तक होना चाहिए', button: 'भुगतान का अभ्यास',
    heading: <>One last look <em>before paying.</em></>,
    story: 'She checks the date, seat and fare. At ₹450, the trip fits her ₹500 budget. She can still go back and change anything.',
    hindi: 'शनिवार, सीट 5 और कुल ₹450। यहाँ असली पैसे नहीं कटेंगे।',
    english: 'Saturday, seat 5 and ₹450 in total. No real money will be charged.',
  },
  {
    picture: 'ticket', title: 'अभ्यास का टिकट', goal: 'कोई असली बुकिंग नहीं हुई।',
    heading: <><em>Her ticket,</em> in her hands.</>,
    story: 'After a pretend payment, Maa gets her practice ticket. The day, seat and fare are just as she chose them.',
    hindi: 'आपने खुद तारीख बदली। अब टिकट शनिवार का है।',
    english: 'You changed the date yourself. Your ticket is for Saturday.',
  },
] as const;

const overview = {
  picture: 'overview', title: 'आज क्या सीखें?', goal: 'असली पैसे नहीं लगते।',
  heading: <>What would you like to <em>learn next?</em></>,
  story: 'Maybe it’s paying the local grocer by UPI. Maybe it’s finding the right train home. Nudge gives you a place to practise both, one tap at a time.',
  hindi: 'आप क्या सीखना चाहेंगे?',
} as const;

type Chapter = typeof chapters[number] | typeof overview;

function chapterArt(picture: Chapter['picture']) {
  return picture === 'bus' || picture === 'seat' ? 'bus' : 'ticket';
}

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

function Choices({ picture }: Pick<Chapter, 'picture'>) {
  if (picture === 'seat') {
    return (
      <>
        <div className={s.panel}><strong>लखनऊ → रामपुर</strong>शनिवार · सुबह 7:00</div>
        <div className={s.seats}>
          {Array.from({ length: 16 }, (_, i) =>
            <span key={i} className={i === 4 ? s.selected : undefined}>{i === 4 ? '✓ ' : ''}{i + 1}</span>)}
        </div>
        <div className={s.row}>सीट 5 <b>₹450</b></div>
      </>
    );
  }
  if (picture === 'review') {
    return (
      <>
        <div className={s.panel}><strong>लखनऊ → रामपुर</strong>सुबह 7:00 → दोपहर 12:30</div>
        <div className={s.row}>तारीख <b>शनिवार, 26 दिसंबर</b></div>
        <div className={s.row}>सीट <b>5 · खिड़की के पास</b></div>
        <div className={s.row}>कुल किराया <b>₹450</b></div>
      </>
    );
  }
  if (picture === 'ticket') {
    return (
      <div className={s.receipt}>
        <Art picture="bus" size={56} />
        <strong>लखनऊ → रामपुर</strong>
        <b>शनिवार, 26 दिसंबर</b>
        <div>सुबह 7:00 → दोपहर 12:30</div>
        <div>सीट 5 · खिड़की के पास</div>
        <div>कुल किराया <b>₹450</b></div>
      </div>
    );
  }
  if (picture === 'overview') {
    return (
      <>
        <div className={s.skill}><Art picture="upi" size={48} />यूपीआई से पैसे भेजना</div>
        <div className={s.skill}><Art picture="train" size={48} />ट्रेन का टिकट लेना</div>
        <div className={s.skill}><Art picture="bus" size={48} />बस का टिकट लेना</div>
        <div className={s.skill}><Art picture="food" size={48} /><div>खाना मँगवाना</div></div>
      </>
    );
  }
  return (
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
}

function VoiceMark() {
  return (
    <svg className={s.voiceMark} viewBox="0 0 28 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M2 10v4m6-9v14m6-17v20m6-15v10m6-7v4" />
    </svg>
  );
}

function Phone({ task }: { task: Chapter }) {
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
          <div className={s.slide}>
            <div className={s.trip}>← {task.title}<Art picture={chapterArt(task.picture)} size={38} /></div>
            <div className={s.goal}>अभ्यास · {task.goal}</div>
            <div className={s.app} data-picture={task.picture}><Choices picture={task.picture} /></div>
            {'button' in task && <div className={s.next}>{task.button} →</div>}
            <div className={s.voice}>
              <b><VoiceMark />साथ में सीखें</b>
              <div>{task.hindi}</div>
              {task.picture === 'bus' && <div>✓ आपने खुद बदल लिया।</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const days = [
  { date: 25, name: 'Friday', hindi: 'शुक्रवार', hint: 'यह शुक्रवार है। शनिवार एक दिन बाद है।' },
  { date: 26, name: 'Saturday', hindi: 'शनिवार', hint: 'जी, शनिवार 26 दिसंबर। आपने खुद चुन लिया।' },
  { date: 27, name: 'Sunday', hindi: 'रविवार', hint: 'यह रविवार है। शनिवार एक दिन पहले है।' },
] as const;

function DateDemo() {
  const [day, setDay] = useState<typeof days[number]>();
  const calendar = useRef<HTMLDivElement>(null);
  const correct = day?.date === 26;
  return (
    <div className={s.exercise} data-stop>
      <div>
        <h2 id="demo-heading">
          <span className={s.interactive}>{correct ? 'Right day.' : day ? 'Wrong day.' : 'Go ahead.'}<br />
            <em>{correct ? 'Same route.' : day ? '₹0 lost.' : 'Tap Sunday.'}</em>
          </span>
          <span className={s.staticExample}>Right day.<br /><em>Same route.</em></span>
        </h2>
        <p className={s.staticExample}>Maa picked Sunday by mistake. Nudge helped her switch to Saturday the 26th without changing her route.</p>
        <p className={s.interactive}>{correct ? 'Maa has her Saturday ticket. The route and fare stayed the same.'
          : day ? 'Maa needs a Saturday bus to Rampur. Change just the date to fix her ticket.'
          : 'Maa needs a Saturday bus to Rampur. Try Sunday and see how Nudge helps.'}</p>
        <div ref={calendar} className={s.calendar} role="group" aria-label="Choose a day in December 2026">
          {days.map(option => (
            <button key={option.date} type="button" aria-pressed={day === option}
              onClick={() => setDay(option)}>
              {option.name}<b>{option.date}</b>
            </button>
          ))}
        </div>
        <div className={s.caption} role="status" aria-atomic="true">
          <VoiceMark />
          <span lang="hi">{day?.hint ?? 'आराम से कोई भी तारीख चुनिए।'}</span>
          {correct ? 'Saturday selected. You did it yourself.' : day
            ? `That’s ${day.name}. Tap Saturday, the 26th.`
            : 'Take your time. Choose any date.'}
        </div>
      </div>
      <div className={s.outcome}>
        <div className={s.ticket} data-correct={correct}>
          <div><span>Practice ticket</span><span>December 2026</span></div>
          <strong>Lucknow <svg viewBox="0 0 64 16" aria-label="to" role="img" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="5" cy="8" r="4" /><path d="M10 8h51m-7-6 7 6-7 6"/>
          </svg> Rampur</strong>
          <div key={day?.date} className={s.travelDate}>{day ? `${day.name}, ${day.date} December` : <>
            <span className={s.interactive}>Choose a travel date</span>
            <span className={s.staticExample}>Saturday, 26 December</span>
          </>}</div>
          <div className={s.stub}><span aria-hidden="true" />₹450</div>
        </div>
        <p>{day && !correct ? 'A real mistake could cost ₹450. Here, Maa pays ₹0.' : 'Nothing is booked. No money changes hands.'}</p>
        <button type="button" disabled={!day} className={s.retry} onClick={() => {
          setDay(undefined);
          calendar.current?.querySelector('button')?.focus();
        }}>Try again</button>
      </div>
    </div>
  );
}

export function LearnNext({ children }: { children: ReactNode }) {
  return (
    <section className={s.overview} id="learn-next" aria-labelledby="next-heading">
      <div className={s.copy}>
        <h2 id="next-heading">{overview.heading}</h2>
        <p>{overview.story}</p>
        <p className={s.future}>You can also practise ordering two veg thalis within a budget. Our goal is to let you name any everyday task and have Nudge build a practice version for you.</p>
        {children}
      </div>
      <Phone task={overview} />
    </section>
  );
}

export function Story() {
  return (
    <>
      <section className={s.demo} id="examples" aria-labelledby="demo-heading" tabIndex={-1}>
        <DateDemo />
      </section>
      <section className={s.deck} aria-label="How Nudge helps">
        {chapters.map(task => (
          <article key={task.picture} data-scene className={s.scene}>
            <div className={s.copy} data-stop>
              <h2>{task.heading}</h2>
              <p>{task.story}</p>
              <blockquote><VoiceMark /><span>“{task.english}”</span></blockquote>
            </div>
            <Phone task={task} />
          </article>
        ))}
      </section>
      <section className={s.chapter} data-chapter="practice">
        <div className={s.pin}>
          <div className={s.practice} data-stop>
            <h2>A little less help <em>each time.</em></h2>
            <p>Imagine three trips. At first she needs the exact date. Later, a reminder to check the day might be enough.</p>
            <div className={s.attempts}>
              {['Travel on Saturday', 'Travel on Friday', 'Travel on Monday'].map((goal, index) => (
                <div key={goal} className={s.attempt} data-attempt>
                  <strong>{['A clear hint', 'A gentle reminder', 'On her own'][index]}</strong>
                  <div>{goal}</div>
                  <Dates />
                  <div className={s.help}>
                    {index === 0 && <span lang="hi">शनिवार को जाना है। 26 पर दबाइए।</span>}
                    {index === 1 && <span lang="hi">ज़रा दिन देखिए।</span>}
                    {index === 2 && <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
                      <path d="M6 16l7 7 13-15" stroke="currentColor" fill="none" strokeWidth="3" strokeLinecap="round" />
                    </svg>}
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
