/** A signed, server-owned speech request. The API key never reaches the player. */
export type StreamVoice = { uri: string; headers: Record<string, string> };
export type VoiceSource = number | string | StreamVoice;

/** Fall back to the prepared line or caption if live speech never starts. */
export const streamStartLimit = 4_000;
