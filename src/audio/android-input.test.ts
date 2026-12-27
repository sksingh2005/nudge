import { androidInput } from '@/audio/android-input';

const frame = { data: new Int16Array([200, -350]).buffer, sampleRate: 16000, channels: 1, timestamp: 0 };

function setup() {
  const stream = { start: jest.fn(async () => {}), stop: jest.fn() };
  const input = androidInput();
  const open = input.bind(stream);
  const push = jest.fn();
  const controller = new AbortController();
  return { stream, input, open, push, controller };
}

it('preserves the first PCM frame and detaches between consecutive turns', async () => {
  const { input, open, push, controller, stream } = setup();
  input.receive(frame);
  expect(push).not.toHaveBeenCalled();
  const pending = open(push, controller.signal);
  input.receive(frame);
  const stop = await pending;
  expect(push).toHaveBeenCalledWith(new Uint8Array(frame.data));
  await stop();
  input.receive(frame);
  const next = jest.fn();
  const again = open(next, controller.signal);
  input.receive(frame);
  await stop();
  input.receive(frame);
  await (await again)();
  expect(push).toHaveBeenCalledTimes(1);
  expect(next).toHaveBeenCalledTimes(2);
  expect(stream.stop).toHaveBeenCalledTimes(2);
});

it.each([{ sampleRate: 48000 }, { channels: 2 }])('releases incompatible input for the recorder: %j', async format => {
  const { input, open, push, controller, stream } = setup();
  const pending = open(push, controller.signal);
  input.receive({ ...frame, ...format });
  await expect(pending).rejects.toThrow();
  expect(push).not.toHaveBeenCalled();
  expect(stream.stop).toHaveBeenCalledTimes(1);
});

it('closes a stream cancelled during startup and ignores late audio', async () => {
  const { input, open, push, controller, stream } = setup();
  const pending = open(push, controller.signal);
  controller.abort();
  await expect(pending).rejects.toThrow();
  input.receive(frame);
  expect(push).not.toHaveBeenCalled();
  expect(stream.stop).toHaveBeenCalledTimes(1);
});

it('falls back when a microphone opens but never supplies data', async () => {
  jest.useFakeTimers();
  try {
    const { open, push, controller, stream } = setup();
    const failed = expect(open(push, controller.signal)).rejects.toThrow();
    await jest.advanceTimersByTimeAsync(1600);
    await failed;
    expect(stream.stop).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
  }
});
