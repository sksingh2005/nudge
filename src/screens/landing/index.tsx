import { Link } from 'expo-router';
import Head from 'expo-router/head';
import { type ComponentProps, type CSSProperties } from 'react';

import { LearnNext, Story } from './story';
import { useStory } from './use-story';
import { Mark } from '@/components/mark';
import { colors, fonts, layout } from '@/theme';

import styles from './landing.module.css';

const title = 'Nudge | A safe place to practise everyday apps';
const description = 'Practise bus and train bookings and UPI payments with a voice companion that speaks Hindi, Marathi or English.';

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

function OpenApp({ label = 'Try Nudge', href = '/home' }: { label?: string; href?: '/home' | '/demo' }) {
  return (
    <Link href={href} asChild>
      <Anchor className={styles.button}>
        {label}
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
      </Anchor>
    </Link>
  );
}

/** The newest GitHub release. Keep the file name the same in every release. */
const apk = 'https://github.com/sksingh2005/nudge/releases/latest/download/nudge-android.apk';

function DownloadApp() {
  return (
    <div className={styles.download}>
      <a href={apk}>Download for Android</a>
      <small>92 MB. Ask a family member to help you install this.</small>
    </div>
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
        <svg className={styles.thread} data-thread aria-hidden="true" focusable="false">
          <path />
          <circle r="8" />
        </svg>
        <div className={styles.opening}>
          <header>
            <Mark size={layout.pictogram} />Nudge
            <OpenApp label="Open app" />
          </header>
          <section className={styles.hero}>
            <div>
              <h1 lang="hi">“बेटा, तू ही कर दे।<br /><span>गलत हो गया तो?”</span></h1>
              <p className={styles.translation}>“You do it for me. What if I get it wrong?”</p>
              <p>A safe place to practise everyday apps, with a voice companion in Hindi, Marathi or English.</p>
              <OpenApp href="/demo" label="Try the 1-minute demo" />
              <DownloadApp />
            </div>
            <img
              src={require('./mum-1402.webp').uri}
              srcSet={`${require('./mum-700.webp').uri} 700w, ${require('./mum-1402.webp').uri} 1402w`}
              sizes="(max-width: 784px) 100vw, 60vw"
              width="1402" height="1122" fetchPriority="high"
              alt="Maa tries an app herself while her daughter sits beside her."
            />
          </section>
        </div>
        <Story />
        <section className={styles.chapter} data-chapter="end">
          <div className={styles.pin}>
            <Mark size={108} />
            <h2 lang="hi">“रुक, मैं खुद करती हूँ।”</h2>
            <p>“Wait, I’ll do it myself.”</p>
          </div>
        </section>
        <LearnNext>
          <OpenApp />
          <p className={styles.status}>Ask a question aloud in Hindi, Marathi or English. No real bookings or payments. Nudge never asks for a real PIN or OTP.</p>
        </LearnNext>
      </main>
      <footer>
        Built with Sarvam for the Sarvam Year-End Hackathon
        <a href="https://github.com/sksingh2005/nudge">GitHub</a>
      </footer>
    </div>
  );
}
