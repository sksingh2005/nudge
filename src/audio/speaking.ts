import { signal } from '@/audio/signal';

/** Only the players in voice.ts and voice.web.ts set this. */
export const { set: setSpeaking, use: useSpeaking } = signal(false);

/** How loud the microphone is, in decibels, ten times a second while it is on. */
export const { set: setVoiceLevel, use: useVoiceLevel } = signal<number | undefined>(undefined);
