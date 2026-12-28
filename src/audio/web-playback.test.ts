jest.mock('expo-asset', () => ({ Asset: {} }));
jest.mock('@/audio/speaking', () => ({ setSpeaking: jest.fn() }));

it('keeps the selected pace for web guidance and live replies and resets on a new practice', async () => {
  const original = global.Audio;
  const voice = {
    play: jest.fn(async () => {}),
    pause: jest.fn(),
    preservesPitch: false,
    playbackRate: 1,
    defaultPlaybackRate: 1,
  };
  global.Audio = jest.fn(() => voice) as unknown as typeof Audio;
  const fetch = jest.spyOn(global, 'fetch').mockResolvedValue(new Response('sample'));
  const { speak, stopSpeaking } = jest.requireActual<typeof import('./voice.web')>('./voice.web.ts');
  try {
    speak('intro.mp3', undefined, 0.8);
    expect(voice).toMatchObject({ preservesPitch: true, playbackRate: 0.8, defaultPlaybackRate: 0.8 });
    speak({ uri: 'https://nudge.test/api/speak', headers: {} }, undefined, 0.8);
    await new Promise(resolve => setImmediate(resolve));
    expect(voice.play).toHaveBeenCalledTimes(2);
    expect(voice.playbackRate).toBe(0.8);
    speak('another-lesson.mp3');
    expect(voice.playbackRate).toBe(1);
  } finally {
    stopSpeaking();
    fetch.mockRestore();
    global.Audio = original;
  }
});

it('resumes a local recording without replacing the unlocked element or its position', () => {
  const original = global.Audio;
  const element = { play: jest.fn(async () => {}), pause: jest.fn(), currentTime: 0 };
  global.Audio = jest.fn(() => element) as unknown as typeof Audio;
  try {
    jest.isolateModules(() => {
      const { speak, pauseRecording, stopSpeaking } = jest.requireActual<typeof import('./voice.web')>('./voice.web.ts');
      const owner = jest.fn();
      speak('request.mp3', owner);
      element.currentTime = 3;
      pauseRecording(owner, true);
      expect(element.pause).toHaveBeenCalled();
      pauseRecording(owner, false);
      expect(element.currentTime).toBe(3);
      expect(element.play).toHaveBeenCalledTimes(2);
      stopSpeaking();
      pauseRecording(owner, false);
      expect(element.play).toHaveBeenCalledTimes(2);
    });
  } finally {
    global.Audio = original;
  }
});
