import { quietLimit, recordingLimit, type AskResult } from '@/companion/ask';

/**
 * One meter sample every 100 ms. It ignores single bumps and short pauses. The
 * room sets the floor, and speech has to rise above it. Once she has spoken,
 * the bar rises towards her own voice, so that a noisy room does not sound
 * like someone who never finishes.
 */
export function listenForSpeech(alreadySpeaking = false) {
  let floor: number | undefined;
  let peak = -80;
  let voiced = 0;
  let lastVoice = 0;
  return (db: number | undefined, elapsed: number) => {
    if (db !== undefined && elapsed >= 200) {
      const level = Math.max(-80, db);
      if (floor === undefined) {
        floor = level;
        if (alreadySpeaking) lastVoice = elapsed;
      }
      const threshold = Math.max(-49, floor + (lastVoice ? Math.max(6, (peak - floor) * 0.4) : 9));
      const isVoice = level > threshold;
      if (isVoice) {
        peak = Math.max(peak, level);
        if (++voiced >= 2 || lastVoice) lastVoice = elapsed;
      } else {
        voiced = 0;
      }
      // It falls quickly, for when she was already speaking as the microphone opened.
      floor += (level - floor) * (level < floor ? 0.3 : isVoice ? 0.01 : 0.05);
    }
    if (lastVoice && elapsed - lastVoice >= 1300) return 'send';
    // A question begun just before a silent recording rolls over deserves its
    // ending too. Keep two seconds below the service's 30-second limit.
    if (elapsed >= recordingLimit) return lastVoice ? 'send' : 'discard';
    if (elapsed >= quietLimit && !lastVoice && !voiced) return 'discard';
    if (lastVoice) return 'speech';
    return 'listen';
  };
}

/** Voice samples that are enough to stop the companion, about half a second of speech. */
export const enoughToStop = 4;

/**
 * Listens while the companion speaks. The microphone hears some of that voice
 * too, so the learner has to be clearly louder than what is left of it.
 * Returns how many samples in a row sounded like the learner.
 */
export function listenOver(margin = 8) {
  let echo = -80;
  let voiced = 0;
  return (db: number | undefined, elapsed: number) => {
    if (db === undefined) return voiced;
    const level = Math.max(-80, db);
    // The first moments show how much of the companion comes back.
    if (elapsed < 800) {
      echo = Math.max(echo, level);
    } else if (level > Math.max(-40, echo + margin)) {
      voiced++;
    } else {
      voiced = Math.max(0, voiced - 1);
      echo += level > echo ? (level - echo) * 0.3 : -0.3;
    }
    return voiced;
  };
}

/** Speech that made no sense is asked for once more. Don't reopen the mic after a request to stop. */
export function afterReply(reply: Extract<AskResult, { kind: 'reply' }>['reply']) {
  if (reply === 'notHeard' || reply === 'unclear') return 'askAgain';
  if (reply === 'stop' || reply === 'realFraud') return 'mute';
  return 'answer';
}
