import { Link } from 'expo-router';
import Head from 'expo-router/head';
import { type ComponentProps, type CSSProperties } from 'react';

import { Story } from './story';
import { useStory } from './use-story';
import { Mark } from '@/components/mark';
import { colors, fonts, layout } from '@/theme';

import styles from './landing.module.css';

const title = 'Nudge | A safe place to practise everyday apps';
const description = 'See how Nudge plans to help parents practise tickets, UPI and food orders with a voice companion in their own language.';

const theme: CSSProperties & Record<`--${string}`, string> = {
  '--indigo': colors.whatIf,
  '--lavender': colors.whatIfSoft,
  '--page': colors.page,
  '--card': colors.card,
  '--ink': colors.ink,
  '--muted': colors.muted,
  '--line': colors.line,
  '--action': colors.action,
  '--soft': colors.actionSoft,
  '--ring': colors.companion,
  '--strip': colors.companionSoft,
  '--regular': fonts.regular,
  '--bold': fonts.bold,
  '--semibold': fonts.semiBold,
};

/** Keep Expo Router's web onClick and leave its native handler off the DOM. */
function Anchor({ onPress: _onPress, ...props }: ComponentProps<'a'> & { onPress?: unknown }) {
  return <a {...props} />;
}

function OpenApp() {
  return (
    <Link href="/home" asChild>
      <Anchor className={styles.button}>
        Open the app preview
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
      </Anchor>
    </Link>
  );
}

export function Landing() {
  const page = useStory();
  return (
    <div className={styles.page} lang="en" style={theme} ref={page}>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
      </Head>
      <main>
        <div className={styles.opening}>
          <header>
            <Mark size={layout.pictogram} />Nudge
            <a href="#examples">See how it works <span aria-hidden="true">↓</span></a>
          </header>
          <section className={styles.hero}>
            <div>
              <h1>Let Maa take <span>the lead.</span></h1>
              <p>We’re building a safe place for parents to practise everyday apps, with a voice companion to explain mistakes in their own language.</p>
              <OpenApp />
              <p className={styles.status}>Practise booking a bus or train ticket with a companion who speaks Hindi, Marathi or English.</p>
            </div>
            <img
              src={require('./mum-1402.webp').uri}
              srcSet={`${require('./mum-700.webp').uri} 700w, ${require('./mum-1402.webp').uri} 1402w`}
              sizes="(max-width: 784px) 90vw, (max-width: 1440px) 50vw, 700px"
              width="1402" height="1122" fetchPriority="high"
              alt="Maa tries an app herself while her daughter sits beside her."
            />
          </section>
        </div>
        <section className={styles.chapter} data-chapter="fear">
          <div className={styles.pin}>
            <h2 lang="hi">“बेटा, तू ही कर दे। गलत हो गया तो?”</h2>
            <p>“You do it for me. What if I get it wrong?”</p>
            <p>Imagine your mother booking a ticket. She remembers the steps. But one tap on the wrong date could cost her the fare.</p>
          </div>
        </section>
        <Story />
        <section className={styles.chapter} data-chapter="end">
          <div className={styles.pin}>
            <Mark size={108} />
            <h2 lang="hi">“रुक, मैं खुद करती हूँ।”</h2>
            <p>“Wait, I’ll do it myself.”</p>
            <OpenApp />
            <p className={styles.status}>No real bookings, money or accounts. Nudge never asks for a real PIN or OTP.</p>
          </div>
        </section>
      </main>
      <footer>
        Built with Sarvam for the Sarvam Year-End Hackathon
        <a href="https://github.com/sksingh2005/nudge">GitHub</a>
      </footer>
    </div>
  );
}
