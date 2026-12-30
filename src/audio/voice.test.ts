import { createAudioPlayer } from 'expo-audio';

import { saveClip, savedClip } from '@/audio/sound-file';

jest.mock('expo-audio', () => ({ createAudioPlayer: jest.fn(), setAudioModeAsync: jest.fn().mockResolvedValue(undefined) }));
jest.mock('@/audio/sound-file', () => ({ keepLesson: jest.fn(), savedClip: jest.fn(), saveClip: jest.fn() }));
jest.mock('@/audio/speaking', () => ({ setSpeaking: jest.fn() }));

// The Node preset otherwise resolves voice.web.ts; exercise the native adapter explicitly.
const { speak, stopSpeaking } = jest.requireActual('./voice.ts') as typeof import('./voice');

type Status = { playing?: boolean; didJustFinish?: boolean; error?: string };
type TestPlayer = { play: jest.Mock; pause: jest.Mock; release: jest.Mock; setPlaybackRate: jest.Mock; seekTo: jest.Mock; remove: jest.Mock; emit: (status: Status) => void };
const players: TestPlayer[] = [];

beforeEach(() => {
  jest.useFakeTimers();
  stopSpeaking();
  players.length = 0;
  jest.clearAllMocks();
  jest.mocked(createAudioPlayer).mockImplementation(() => {
    let emit = (_status: Status) => {};
    const player: TestPlayer = {
      play: jest.fn(), pause: jest.fn(), release: jest.fn(), setPlaybackRate: jest.fn(), seekTo: jest.fn().mockResolvedValue(undefined),
      remove: jest.fn(), emit: status => emit(status),
    };
    players.push(player);
    return { ...player, addListener: jest.fn((_event, listener) => {
      emit = listener;
      return { remove: player.remove };
    }) } as unknown as ReturnType<typeof createAudioPlayer>;
  });
});

afterEach(() => { stopSpeaking(); jest.useRealTimers(); });

it('applies slow speech to a replay and a live answer and restores normal playback', () => {
  speak('tour');
  players[0].emit({ didJustFinish: true });
  speak('tour', undefined, 0.8);
  expect(players[0].setPlaybackRate).toHaveBeenLastCalledWith(0.8);
  speak({ uri: 'https://nudge.test/api/speak', headers: {} }, undefined, 0.8);
  expect(players[1].setPlaybackRate).toHaveBeenCalledWith(0.8);
  speak('next');
  expect(players[2].setPlaybackRate).toHaveBeenCalledWith(1);
});

it('passes a signed remote source to the native player without downloading it first', () => {
  const source = { uri: 'https://nudge.test/api/speak', headers: { 'x-nudge-speech': 'signed-answer' } };
  const done = jest.fn();
  speak(source, done);
  expect(createAudioPlayer).toHaveBeenCalledWith(source, expect.objectContaining({ preferredForwardBufferDuration: 0.3 }));
  expect(players[0].play).toHaveBeenCalledTimes(1);
  players[0].emit({ didJustFinish: true });
  expect(done).toHaveBeenCalledWith(true);
});

it('releases an interrupted request and ignores its delayed completion event', () => {
  const first = jest.fn();
  const next = jest.fn();
  speak('first', first);
  const old = players[0];
  stopSpeaking();
  expect(old.remove).toHaveBeenCalled();
  expect(old.release).toHaveBeenCalled();
  speak('next', next);
  old.emit({ didJustFinish: true });
  expect(first).not.toHaveBeenCalled();
  expect(next).not.toHaveBeenCalled();
  players[1].emit({ didJustFinish: true });
  expect(next).toHaveBeenCalledWith(true);
});

it('repeats a completed answer without another synthesis request', async () => {
  const source = { uri: 'https://nudge.test/api/speak', headers: { 'x-nudge-speech': 'repeat-answer' } };
  speak(source);
  players[0].emit({ didJustFinish: true });
  speak(source);
  await Promise.resolve();
  expect(createAudioPlayer).toHaveBeenCalledTimes(1);
  expect(players[0].seekTo).toHaveBeenCalledWith(0);
  expect(players[0].play).toHaveBeenCalledTimes(2);
});

it('does not resume a cancelled seek when another turn has started', async () => {
  let resolve!: () => void;
  speak('completed');
  players[0].emit({ didJustFinish: true });
  const old = players[0];
  old.seekTo.mockReturnValue(new Promise<void>(done => { resolve = done; }));
  speak('completed');
  stopSpeaking();
  speak('new turn');
  resolve();
  await Promise.resolve();
  expect(old.play).toHaveBeenCalledTimes(1);
});

it('falls back promptly when a stream never starts and ignores its late events', () => {
  const done = jest.fn();
  speak({ uri: 'https://nudge.test/api/speak', headers: {} }, done);
  jest.advanceTimersByTime(4000);
  expect(done).toHaveBeenCalledWith(false);
  players[0].emit({ didJustFinish: true });
  expect(done).toHaveBeenCalledTimes(1);
});

it('lets a longer spoken answer finish once it has started', () => {
  const done = jest.fn();
  speak({ uri: 'https://nudge.test/api/speak', headers: {} }, done);
  jest.advanceTimersByTime(1500);
  players[0].emit({ playing: true });
  jest.advanceTimersByTime(8000);
  expect(done).not.toHaveBeenCalled();
  players[0].emit({ didJustFinish: true });
  expect(done).toHaveBeenCalledWith(true);
});

it('returns to the caption if the player never finishes', () => {
  const done = jest.fn();
  speak('stalled', done);
  jest.advanceTimersByTime(30_000);
  expect(done).toHaveBeenCalledWith(false);
  expect(players[0].release).toHaveBeenCalled();
});

it('holds a prepared line through a long pause and never resumes another lesson', () => {
  const { pauseRecording } = jest.requireActual<typeof import('./voice')>('./voice.ts');
  const done = jest.fn();
  speak('clue', done);
  pauseRecording(done, true);
  expect(players[0].pause).toHaveBeenCalled();
  jest.advanceTimersByTime(60_000);
  expect(done).not.toHaveBeenCalled();
  pauseRecording(done, false);
  expect(players[0].play).toHaveBeenCalledTimes(2);
  expect(players[0].seekTo).not.toHaveBeenCalled();
  speak('new lesson');
  pauseRecording(done, false);
  expect(players[1].play).toHaveBeenCalledTimes(1);
});

const remote = 'https://nudge.test/assets/audio/bus/welcome.mr.mp3';

it('plays a website recording from the phone once it is saved', () => {
  jest.mocked(savedClip).mockReturnValueOnce('file:///voices/welcome.mp3');
  speak(remote);
  expect(saveClip).not.toHaveBeenCalled();
  expect(createAudioPlayer).toHaveBeenCalledWith('file:///voices/welcome.mp3', expect.anything());
});

it('downloads a website recording the first time and then plays it', async () => {
  jest.mocked(saveClip).mockResolvedValueOnce('file:///voices/welcome.mp3');
  speak(remote);
  await jest.advanceTimersByTimeAsync(0);
  expect(createAudioPlayer).toHaveBeenCalledWith('file:///voices/welcome.mp3', expect.anything());
});

it('returns to the caption when a download is late or fails, and never speaks afterwards', async () => {
  let arrive = (_uri: string) => {};
  jest.mocked(saveClip).mockReturnValueOnce(new Promise(resolve => { arrive = resolve; }));
  const late = jest.fn();
  speak(remote, late);
  await jest.advanceTimersByTimeAsync(4_000);
  expect(late).toHaveBeenCalledWith(false);
  arrive('file:///voices/welcome.mp3');
  await jest.advanceTimersByTimeAsync(0);
  expect(createAudioPlayer).not.toHaveBeenCalled();

  jest.mocked(saveClip).mockRejectedValueOnce(new Error('offline'));
  const failed = jest.fn();
  speak(remote, failed);
  await jest.advanceTimersByTimeAsync(0);
  expect(failed).toHaveBeenCalledWith(false);
});

it('drops a download the learner has already moved past', async () => {
  jest.mocked(saveClip).mockResolvedValueOnce('file:///voices/welcome.mp3');
  speak(remote);
  stopSpeaking();
  await jest.advanceTimersByTimeAsync(0);
  expect(createAudioPlayer).not.toHaveBeenCalled();
});
