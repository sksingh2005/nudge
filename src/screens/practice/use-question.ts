import { useFocusEffect } from 'expo-router';
import { useAudioRecorder } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { closeMicrophone, dropRecording, openMicrophone, permission, questionRecording } from '@/audio/microphone';
import { forgetRecording } from '@/audio/sound-file';
import { setVoiceLevel } from '@/audio/speaking';
import { goalClip, guidanceClip, hintClip, replyClip, voices } from '@/audio/spoken';
import { afterReply, listenForSpeech } from '@/audio/turn';
import { sourceOf, useVoice } from '@/audio/use-voice';
import { speak, stopSpeaking } from '@/audio/voice';
import type { AskContext, AskResult, Turn } from '@/companion/ask';
import { fetchAnswerVoice, sendQuestion } from '@/companion/ask-companion';
import { captionText } from '@/companion/caption-text';
import { replies, type ReplyId } from '@/companion/replies';
import { tapHaptic } from '@/haptics';
import type { Language } from '@/i18n/strings';
import type { Attempt } from '@/recipe/attempt';
import { fillGoal } from '@/recipe/describe';
import type { Practice } from '@/session/practice';
import { shouldSpeakUp, type Session } from '@/session/session';

type Answer = { text: string; heard?: string; clip?: string; sound?: string };
type Phase = 'idle' | 'opening' | 'listening' | 'thinking' | 'preparing' | 'speaking' | 'rest';
type Mode = 'off' | 'on' | 'blocked' | 'muted';

export function useQuestion({ attempt, session, caption }: Practice, language: Language, paying: boolean) {
  const recorder = useAudioRecorder(questionRecording);
  useVoice(language, attempt.recipe.id);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [stopped, setStopped] = useState(false);
  const [mode, setMode] = useState<Mode>('off');
  const [focused, setFocused] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const active = focused && foreground;
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));
  const [request, setRequest] = useState<{ replay?: Answer }>({});
  const history = useRef<Turn[]>([]);
  const access = useRef<Promise<boolean> | null>(null);
  const enabled = useRef(false);
  const previous = useRef<{ caption: Practice['caption']; request: typeof request } | null>(null);
  const pending = useRef(Promise.resolve());
  const failures = useRef(0);
  const lastActivity = useRef(0);
  const finishNow = useRef<() => void>(() => {});

  const activity = useCallback(() => {
    lastActivity.current = Date.now();
  }, []);

  function start() {
    if (mode !== 'off') return;
    access.current = permission();
    enabled.current = true;
    setMode('on');
  }

  function toggle() {
    tapHaptic();
    setStopped(false);
    enabled.current = !enabled.current;
    stopSpeaking();
    failures.current = 0;
    if (enabled.current) access.current = permission(true);
    else history.current = [];
    setMode(enabled.current ? 'on' : 'muted');
    setRequest({});
  }

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    history.current = [];
    setStopped(false);
    setAnswer(null);
  }, [session, language]);

  useEffect(() => {
    if (!active || paying) {
      setPhase('idle');
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setInterval>;
    let recording = false;
    let last: Answer | null = null;
    const changed = previous.current?.caption !== caption;
    const replay = previous.current?.request !== request && request.replay;
    previous.current = { caption, request };
    const prepared = caption ? { text: captionText(caption, attempt, language), clip: caption.clip } : null;
    if (changed) setAnswer(null);
    setPhase('idle');
    activity();

    function block() {
      enabled.current = false;
      setMode('blocked');
      setPhase('idle');
    }

    // The queue holds only recorder operations, never a network request.
    function listen() {
      if (signal.aborted) return;
      if (!enabled.current || session.screen === 'goal' || shouldSpeakUp(session, attempt)) {
        return setPhase('idle');
      }
      if (Date.now() - lastActivity.current >= 60_000) return setPhase('rest');
      setPhase('opening');
      setVoiceLevel(undefined);
      pending.current = pending.current.then(async () => {
        if (signal.aborted) return;
        try {
          await openMicrophone(recorder);
          if (signal.aborted) return await dropRecording(recorder);
          recorder.record();
          recording = true;
          setPhase('listening');
          const sample = listenForSpeech();
          const start = Date.now();
          let heardSpeech = false;
          finishNow.current = () => void finish(heardSpeech);
          timer = setInterval(() => {
            const db = recorder.getStatus().metering;
            setVoiceLevel(db);
            const result = sample(db, Date.now() - start);
            if (result === 'speech') {
              heardSpeech = true;
              activity();
            }
            if (result === 'send') void finish(true);
            else if (result === 'discard' || Date.now() - lastActivity.current >= 60_000) void finish(false);
          }, 100);
        } catch {
          if (!signal.aborted) block();
        }
      });
    }

    function play(line: Answer | null) {
      if (signal.aborted) return;
      last = line;
      const source = sourceOf(line, language);
      if (source === undefined) return listen();
      setPhase('speaking');
      speak(source, () => {
        if (signal.aborted) return;
        activity();
        listen();
      });
    }

    async function finish(send: boolean) {
      if (!recording) return;
      recording = false;
      clearInterval(timer);
      const closing = closeMicrophone(recorder).catch(() => null);
      pending.current = closing.then(() => {});
      const file = await closing;
      if (!file) return signal.aborted ? undefined : block();
      if (!send || signal.aborted) {
        forgetRecording(file);
        return listen();
      }
      setPhase('thinking');
      const context = { ...askContext(attempt, session, language), history: history.current };
      const result = await sendQuestion(file, context, signal).catch(() => null).finally(() => forgetRecording(file));
      if (signal.aborted) return;
      failures.current = result ? 0 : failures.current + 1;
      if (!result) {
        // One slow moment must not end the conversation. A second in a row would
        // only repeat the hint, so rest until she turns the microphone on again.
        if (failures.current > 1) {
          enabled.current = false;
          setMode('muted');
        }
        return playHint();
      }
      await respond(result);
    }

    function playHint() {
      const line = hint(attempt, session, language);
      setAnswer(line);
      play(line);
    }

    async function respond(result: AskResult) {
      if (result.kind === 'repeat') return play(last ?? prepared);
      if (result.kind === 'hint') return playHint();
      if (result.kind === 'reply') {
        const action = afterReply(result.reply);
        if (action === 'listen') return listen();
        if (action === 'mute') {
          enabled.current = false;
          setStopped(true);
          history.current = [];
          setMode('muted');
        }
        const line = { ...reply(result.reply, language), heard: result.heard };
        setAnswer(line);
        return play(line);
      }
      const { text, heard, signature } = result;
      history.current = [...history.current, { text, heard, signature }].slice(-3);
      setAnswer({ text, heard });
      setPhase('preparing');
      const sound = Object.hasOwn(voices, language)
        ? await fetchAnswerVoice(result, language, signal).catch(() => undefined) : undefined;
      if (signal.aborted) return;
      const line = { text, heard, sound };
      setAnswer(line);
      play(line);
    }

    void pending.current.then(async () => {
      if (signal.aborted) return;
      if (enabled.current && !(await access.current) && !signal.aborted) block();
      if (signal.aborted) return;
      if (replay) play(replay);
      else if (changed && prepared) play(prepared);
      else listen();
    });
    return () => {
      controller.abort();
      clearInterval(timer);
      stopSpeaking();
      if (recording) pending.current = dropRecording(recorder);
    };
  }, [active, paying, request, recorder, session, attempt, language, caption, activity]);

  const line = answer ?? (caption ? { text: captionText(caption, attempt, language), clip: caption.clip } : null);
  const sayAgain = line && sourceOf(line, language) !== undefined ? () => setRequest({ replay: line }) : undefined;
  return {
    phase, mode, line, active, stopped, start, toggle, sayAgain, activity, lastActivity,
    finish: () => finishNow.current(),
    wake: () => { activity(); if (phase === 'rest') setRequest({}); },
  };
}

const reply = (id: ReplyId, language: Language): Answer => ({
  text: replies[id][language],
  clip: replyClip(id),
});

/** Where to look on this screen. It is recorded, so it needs no connection. */
function hint({ recipe, ...attempt }: Attempt, { screen, calendar }: Session, language: Language): Answer {
  if (screen === 'what-if') return reply('whatIf', language);
  const step = recipe.steps.find(({ id }) => id === screen);
  if (calendar !== undefined && step?.guidance?.calendar) {
    return { text: step.guidance.calendar[0][language], clip: guidanceClip(recipe.id, step.id, 'calendar', 0) };
  }
  return {
    text: fillGoal(step ? step.hint : recipe.goal.line, { recipe, ...attempt }, language),
    clip: step ? hintClip(recipe.id, step.id) : goalClip(recipe.id),
  };
}

function askContext({ recipe, variationId, today }: Attempt, session: Session, language: Language): AskContext {
  const two = (part: number) => String(part).padStart(2, '0');
  return {
    recipeId: recipe.id,
    variationId,
    language,
    today: `${today.getFullYear()}-${two(today.getMonth() + 1)}-${two(today.getDate())}`,
    screen: session.screen,
    calendar: session.calendar,
    choices: session.choices,
  };
}
