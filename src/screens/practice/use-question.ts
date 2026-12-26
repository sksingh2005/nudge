import { useFocusEffect } from 'expo-router';
import { useAudioRecorder } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { closeMicrophone, dropRecording, openMicrophone, permission, questionRecording } from '@/audio/microphone';
import { forgetRecording } from '@/audio/sound-file';
import { setVoiceLevel } from '@/audio/speaking';
import { beatsOf, goalClip, guidanceClip, hintClip, replyClip, voices } from '@/audio/spoken';
import { afterReply, listenForSpeech } from '@/audio/turn';
import { sourceOf, useVoice, type Said as VoiceSource } from '@/audio/use-voice';
import { speak, stopSpeaking } from '@/audio/voice';
import type { AskContext, LastSaid, Turn } from '@/companion/ask';
import { fetchAnswerVoice, fetchGuidance, sendQuestion } from '@/companion/ask-companion';
import { captionBeats } from '@/companion/caption-text';
import { replies, type ReplyId } from '@/companion/replies';
import { tapHaptic } from '@/haptics';
import { useName } from '@/learner';
import type { Language } from '@/i18n/strings';
import type { Attempt } from '@/recipe/attempt';
import { fillGoal } from '@/recipe/describe';
import type { Practice } from '@/session/practice';
import { shouldSpeakUp, type Session } from '@/session/session';

type Answer = VoiceSource & { text: string; heard?: string; signature?: string; fallback?: Answer };
/** What the companion is saying, and which beat of it. */
type Said = { beats: Answer[]; at: number };

/** A breath between two beats, and a moment for a tap to land or a screen to settle before the first. */
const breath = 90;
const settle = 180;
/** How long a beat stays up when there is no sound to follow. */
const readingTime = (text: string) => Math.max(2_200, text.length * 60);
type Phase = 'idle' | 'opening' | 'listening' | 'thinking' | 'preparing' | 'speaking' | 'rest';
type Mode = 'off' | 'on' | 'blocked' | 'muted';

export function useQuestion({ attempt, session, caption }: Practice, language: Language, paying: boolean) {
  const recorder = useAudioRecorder(questionRecording);
  const name = useName();
  const { id: recipeId, steps, rules } = attempt.recipe;
  const place = steps.findIndex(({ id }) => id === session.screen);
  const near = steps.slice(Math.max(0, place), place + 2);
  const corrects = near.some((step) => step.kind === 'review' || rules.some((rule) => 'field' in step && step.field === rule.field));
  useVoice(language, recipeId, [...near.map(({ id }) => id), ...(corrects ? rules.map(({ mistakeId }) => mistakeId) : [])], name);
  const [said, setSaid] = useState<Said | null>(null);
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
  const [request, setRequest] = useState<{ replay?: Answer[] }>({});
  const history = useRef<Turn[]>([]);
  const lastSpoken = useRef<Answer[] | null>(null);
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
    else { history.current = []; lastSpoken.current = null; }
    setMode(enabled.current ? 'on' : 'muted');
    setRequest({});
  }

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    history.current = [];
    lastSpoken.current = null;
    setStopped(false);
    setSaid(null);
  }, [attempt, language, name]);

  useEffect(() => {
    if (!active || paying) {
      setPhase('idle');
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setInterval>;
    let pause: ReturnType<typeof setTimeout>;
    let recording = false;
    const changed = previous.current?.caption !== caption;
    const replay = previous.current?.request !== request && request.replay;
    previous.current = { caption, request };
    const prepared = caption && captionBeats(caption, attempt, language, name);
    if (changed) setSaid(null);
    setPhase('idle');
    activity();

    function block() {
      enabled.current = false;
      setMode('blocked');
      setPhase('idle');
    }

    function contextForTurn(): AskContext {
      const last = lastSpoken.current?.[0];
      const lastSaid: LastSaid | undefined = last?.clip ? { clip: last.clip } :
        last?.signature ? { text: last.text, signature: last.signature } : undefined;
      return { ...askContext(attempt, session, language), name, history: history.current, lastSaid };
    }

    async function reactToScreen() {
      if (!prepared || signal.aborted) return;
      // Keep corrections and unavailable choices on their code-selected recordings.
      const adaptable = caption?.rotation && !caption.clip.includes('/unavailable/') || caption?.clip.includes('/says/');
      if (!adaptable) return play(prepared);
      setPhase('preparing');
      const result = await fetchGuidance(contextForTurn(), prepared[0].clip, signal).catch(() => null);
      if (signal.aborted) return;
      if (!result) return play(prepared);
      const sound = await fetchAnswerVoice(result, language, signal).catch(() => undefined);
      if (signal.aborted) return;
      if (!sound) return play(prepared);
      play([{ text: result.text, signature: result.signature, sound, fallback: prepared[0] }]);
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

    /** Says one beat after another, with its caption, and then listens. */
    function play(beats: Answer[] | null, at = 0) {
      if (signal.aborted) return;
      if (!beats) return listen();
      lastSpoken.current = beats;
      const beat = beats[at];
      setSaid({ beats, at });
      const isLast = at === beats.length - 1;
      const next = (wait: number) => {
        if (signal.aborted) return;
        activity();
        pause = setTimeout(() => isLast ? listen() : play(beats, at + 1), wait);
      };
      const source = sourceOf(beat, language);
      if (source === undefined) return next(readingTime(beat.text));
      setPhase('speaking');
      const began = Date.now();
      // Sound that ends at once did not play, so leave time to read instead.
      speak(source, played => {
        if (!played && beat.fallback && !signal.aborted) return play([beat.fallback]);
        next(!played || Date.now() - began < 300 ? readingTime(beat.text) : breath);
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
      const context = contextForTurn();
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
      play([hint(attempt, session, language)]);
    }

    async function respond(result: Awaited<ReturnType<typeof sendQuestion>>) {
      if (result.kind === 'repeat') return play(lastSpoken.current ?? prepared);
      if (result.kind === 'hint') return playHint();
      if (result.kind === 'reply') {
        const action = afterReply(result.reply);
        if (action === 'listen') return listen();
        if (action === 'mute') {
          enabled.current = false;
          setStopped(true);
          history.current = [];
          lastSpoken.current = null;
          setMode('muted');
        }
        return play([{ ...reply(result.reply, language), heard: result.heard }]);
      }
      const { text, heard, signature } = result;
      history.current = [...history.current, { text, heard, signature }].slice(-3);
      setSaid({ beats: [{ text, heard }], at: 0 });
      setPhase('preparing');
      const sound = Object.hasOwn(voices, language)
        ? await fetchAnswerVoice(result, language, signal).catch(() => undefined) : undefined;
      if (signal.aborted) return;
      play([{ text, heard, sound, signature }]);
    }

    void pending.current.then(async () => {
      if (signal.aborted) return;
      if (enabled.current && !(await access.current) && !signal.aborted) block();
      if (signal.aborted) return;
      if (replay) play(replay);
      else if (changed && prepared) pause = setTimeout(() => void reactToScreen(), settle);
      else listen();
    });
    return () => {
      controller.abort();
      clearInterval(timer);
      clearTimeout(pause);
      stopSpeaking();
      if (recording) pending.current = dropRecording(recorder);
    };
  }, [active, paying, request, recorder, session, attempt, language, caption, activity, name]);

  const beats = said?.beats ?? (caption && captionBeats(caption, attempt, language, name));
  const line: Answer | null = beats?.[said?.at ?? 0] ?? null;
  // The strip keeps room for this one, so that no button moves between two beats.
  const longest = beats?.reduce((most, { text }) => (text.length > most.length ? text : most), '') ?? '';
  const sayAgain = beats && beats.some((beat) => sourceOf(beat, language) !== undefined)
    ? () => setRequest({ replay: beats }) : undefined;
  return {
    phase, mode, line, longest, active, stopped, start, toggle, sayAgain, activity, lastActivity,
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
    return beatsOf(guidanceClip(recipe.id, step.id, 'calendar', 0), step.guidance.calendar[0][language], language)[0];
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
