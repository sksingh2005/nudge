/** A signed, server-owned speech request. The API key never reaches the player. */
export type StreamVoice = { uri: string; headers: Record<string, string> };
export type VoiceSource = number | string | StreamVoice;
