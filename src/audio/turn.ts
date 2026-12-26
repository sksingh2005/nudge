import { longestQuestion, type AskResult } from '@/companion/ask';

/**
 * One meter sample every 100 ms. It ignores single bumps and short pauses. The
 * room sets the floor, and speech has to rise above it. Once she has spoken,
 * the bar rises towards her own voice, so that a noisy room does not sound
 * like someone who never finishes.
 */
export function listenForSpeech() {
  let floor: number | undefined;
  let peak = -80;
  let voiced = 0;
  let lastVoice = 0;
  return (db: number | undefined, elapsed: number) => {
    if (db !== undefined && elapsed >= 200) {
      const level = Math.max(-80, db);
      floor ??= level;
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
    if (elapsed >= longestQuestion * 1000) return lastVoice ? 'send' : 'discard';
    if (lastVoice) return 'speech';
    return 'listen';
  };
}

/** Don't answer background noise or reopen the mic after a request to stop. */
export function afterReply(reply: Extract<AskResult, { kind: 'reply' }>['reply']) {
  if (reply === 'notHeard' || reply === 'unclear') return 'listen';
  if (reply === 'stop' || reply === 'realFraud') return 'mute';
  return 'answer';
}
