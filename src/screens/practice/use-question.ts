import { useFocusEffect } from 'expo-router';
import { useAudioRecorder } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { canTalkOver, closeMicrophone, dropRecording, openMicrophone, permission, questionRecording } from '@/audio/microphone';
import { forgetRecording } from '@/audio/sound-file';
import { setVoiceLevel } from '@/audio/speaking';
import { replyClip, voices } from '@/audio/spoken';
import { afterReply, enoughToStop, listenForSpeech, listenOver } from '@/audio/turn';
import { sourceOf, useVoice, type Said as VoiceSource } from '@/audio/use-voice';
import { speak, stopSpeaking } from '@/audio/voice';
import type { AskContext, LastSaid, Turn } from '@/companion/ask';
import { fetchAnswerVoice, fetchGuidance, sendQuestion } from '@/companion/ask-companion';
import { captionBeats } from '@/companion/caption-text';
import { replies, type ReplyId } from '@/companion/replies';
import { tapHaptic } from '@/haptics';
import { useName } from '@/learner';
import { strings, type Language } from '@/i18n/strings';
import { breath, readingTime, settle } from '@/motion';
import type { Attempt } from '@/recipe/attempt';
import type { Point } from '@/recipe/types';
import type { Practice } from '@/session/practice';
import { shouldSpeakUp, type Session } from '@/session/session';

type Answer = VoiceSource & { text: string; heard?: string; signature?: string; fallback?: Answer; point?: Point };
/** What the companion is saying, and which beat of it. */
type Said = { beats: Answer[]; at: number };

type Phase = 'idle' | 'opening' | 'listening' | 'thinking' | 'preparing' | 'speaking' | 'rest';
type Mode = 'off' | 'on' | 'blocked' | 'muted';

export function useQuestion({ attempt, session, caption }: Practice, language: Language, paying: boolean) {
  const recorder = useAudioRecorder(questionRecording);
  const name = useName();
  const { id: recipeId, steps, rules } = attempt.recipe;
  const place = steps.findIndex(({ id }) => id === session.screen);
  const near = steps.slice(Math.max(0, place), place + 2);
  const corrects = near.some((step) => step.kind === 'review' || !('field' in step) || rules.some((rule) => 'field' in step && step.field === rule.field));
  useVoice(language, recipeId, [...near.map(({ id }) => id), ...(corrects ? rules.map(({ mistakeId }) => mistakeId) : [])], name);
  const [said, setSaid] = useState<Said | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [stopped, setStopped] = useState(false);
  const [mode, setMode] = useState<Mode>('off');
  const [focused, setFocused] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const active = focused && foreground;
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));
  const [request, setRequest] = useState<{ replay?: Answer[]; listen?: boolean }>({});
  const history = useRef<Turn[]>([]);
  const lastSpoken = useRef<Answer[] | null>(null);
  const access = useRef<Promise<boolean> | null>(null);
  const enabled = useRef(false);
  const previous = useRef<{ caption: Practice['caption']; request: typeof request } | null>(null);
  const pending = useRef(Promise.resolve());
  const failures = useRef(0);
  const lastActivity = useRef(0);
  /** Unclear questions in a row. A television should not be asked twice. */
  const unclear = useRef(0);
  /** How much louder than the companion the learner must be. A false alarm raises it. */
  const margin = useRef(8);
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
    setMode(enabled.current ? 'on' : 'muted');
    setRequest({});
  }

  function interrupt() {
    tapHaptic();
    stopSpeaking();
    setStopped(false);
    enabled.current = true;
    failures.current = 0;
    access.current = permission(true);
    setMode('on');
    activity();
    setRequest({ listen: true });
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
    const kind = attempt.recipe.steps.find(step => step.id === session.screen)?.kind;
    const privateEntry = kind === 'pin';
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setInterval>;
    let pause: ReturnType<typeof setTimeout>;
    let recording = false;
    let opened = 0;
    /** Counts openings, so that one no longer wanted closes again. */
    let turn = 0;
    /** Set when the learner talks over the companion, to go on from there if it was only noise. */
    let cut: Said | null = null;
    /** What this recording may have caught of the companion's voice. */
    let spoken: string[] = [];
    let voiced = 0;
    let saying: Said | null = null;
    const changed = previous.current?.caption !== caption;
    const replay = previous.current?.request !== request && request.replay;
    const listenRequested = previous.current?.request !== request && request.listen;
    let learnerHasFloor = Boolean(listenRequested);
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
      // Payment lessons always say their checked words, which the ring also follows.
      const adaptable = !privateEntry && kind !== 'pay' && kind !== 'confirm' && attempt.recipe.picture !== 'upi' && (caption?.rotation && !caption.clip.includes('/unavailable/') || caption?.clip.includes('/says/'));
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
    function record(ready: () => void, failed: () => void) {
      const mine = ++turn;
      const unwanted = () => signal.aborted || mine !== turn;
      pending.current = pending.current.then(async () => {
        if (unwanted()) return;
        try {
          await openMicrophone(recorder);
          if (unwanted()) return await dropRecording(recorder);
          recorder.record();
          recording = true;
          opened = Date.now();
          ready();
        } catch {
          if (!unwanted()) failed();
        }
      });
    }

    /** Throws away what was recorded, or an opening that has not finished. */
    function drop() {
      turn++;
      clearInterval(timer);
      spoken = [];
      voiced = 0;
      if (!recording) return;
      recording = false;
      pending.current = pending.current.then(() => dropRecording(recorder));
    }

    /** Opens the microphone while the companion speaks, so that the learner can cut in. */
    function listenWhileSpeaking() {
      if (privateEntry || !enabled.current || session.screen === 'goal' || !canTalkOver()) return;
      record(() => {
        const sample = listenOver(margin.current);
        timer = setInterval(() => {
          voiced = sample(recorder.getStatus().metering, Date.now() - opened);
          if (voiced >= enoughToStop) return cutIn();
          // Start afresh now and then, or a question would come after many seconds of the companion's own voice.
          if (voiced === 0 && Date.now() - opened > 8_000) {
            const heard = spoken;
            drop();
            spoken = heard;
            listenWhileSpeaking();
          }
        }, 100);
      }, () => {});
    }

    /** The learner is talking, so the companion stops. The same recording goes on, with her first words in it. */
    function cutIn() {
      stopSpeaking();
      clearTimeout(pause);
      clearInterval(timer);
      cut = saying;
      learnerHasFloor = true;
      activity();
      follow(true);
    }

    function follow(alreadySpeaking: boolean) {
      setPhase('listening');
      const sample = listenForSpeech(alreadySpeaking);
      // An explicit Done tap must not discard a short reply the meter missed.
      finishNow.current = () => void finish(true);
      timer = setInterval(() => {
        const db = recorder.getStatus().metering;
        setVoiceLevel(db);
        const result = sample(db, Date.now() - opened);
        if (result === 'speech') activity();
        if (result === 'send') void finish(true);
        else if (result === 'discard' || Date.now() - lastActivity.current >= 60_000) void finish(false);
      }, 100);
    }

    /** The microphone may be open already, and closing it here would lose the learner's first words. */
    function listen(force = learnerHasFloor) {
      if (signal.aborted) return;
      cut = null;
      if (privateEntry || !enabled.current || session.screen === 'goal' || (!force && shouldSpeakUp(session, attempt))) {
        drop();
        return setPhase('idle');
      }
      if (Date.now() - lastActivity.current >= 60_000) {
        drop();
        setSaid(null);
        return setPhase('rest');
      }
      setVoiceLevel(undefined);
      if (recording) {
        clearInterval(timer);
        return follow(false);
      }
      drop();
      setPhase('opening');
      record(() => follow(false), block);
    }

    /** Says one beat after another, with its caption, and then listens. */
    function play(beats: Answer[] | null, at = 0) {
      if (signal.aborted) return;
      if (!beats) return listen();
      learnerHasFloor = false;
      lastSpoken.current = beats;
      cut = null;
      saying = { beats, at };
      const beat = beats[at];
      setSaid(saying);
      const isLast = at === beats.length - 1;
      const next = (wait: number) => {
        if (signal.aborted) return;
        activity();
        // She had just begun, so keep her first words.
        if (isLast && recording && voiced >= 2) return cutIn();
        pause = setTimeout(() => isLast ? listen() : play(beats, at + 1), wait);
      };
      const source = sourceOf(beat, language);
      if (source === undefined) return next(readingTime(beat.text));
      setPhase('speaking');
      // A long recording would be mostly the companion's own voice.
      if (at === 0 || !recording || Date.now() - opened > 4_000) {
        drop();
        listenWhileSpeaking();
      }
      spoken.push(beat.text);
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
      const context = { ...contextForTurn(), ...(spoken.length > 0 && { spoken: spoken.join(' ').slice(-1_500) }) };
      const result = await sendQuestion(file, context, signal).catch(() => null).finally(() => forgetRecording(file));
      if (signal.aborted) return;
      failures.current = result ? 0 : failures.current + 1;
      if (!result) {
        // A network failure is not a request to restart the lesson or mute the learner.
        setSaid({ beats: [{ text: strings[language].answerRetry }], at: 0 });
        return listen();
      }
      await respond(result);
    }

    async function respond(result: Awaited<ReturnType<typeof sendQuestion>>) {
      const isUnclear = result.kind === 'reply' && afterReply(result.reply) === 'askAgain';
      if (cut && result.kind === 'reply' && result.reply === 'notHeard') {
        // It was a noise, or the companion's own voice, so go on from the same place.
        margin.current = Math.min(26, margin.current + 6);
        return play(cut.beats, cut.at);
      }
      unclear.current = isUnclear ? unclear.current + 1 : 0;
      if (unclear.current > 1) return listen();
      if (result.kind === 'repeat') return play(lastSpoken.current ?? prepared);
      if (result.kind === 'hint') {
        setSaid({ beats: [{ text: strings[language].answerRetry, heard: result.heard }], at: 0 });
        return listen();
      }
      if (result.kind === 'reply') {
        const action = afterReply(result.reply);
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
      history.current = [...history.current, { text, heard, signature }].slice(-6);
      setSaid({ beats: [{ text, heard }], at: 0 });
      setPhase('preparing');
      const sound = Object.hasOwn(voices, language)
        ? await fetchAnswerVoice(result, language, signal).catch(() => undefined) : undefined;
      if (signal.aborted) return;
      play([{ text, heard, sound, signature }]);
    }

    void pending.current.then(async () => {
      if (signal.aborted) return;
      if (!privateEntry && enabled.current && !(await access.current) && !signal.aborted) block();
      if (signal.aborted) return;
      if (listenRequested) listen(true);
      else if (replay) play(replay);
      else if (changed && prepared) pause = setTimeout(() => void reactToScreen(), settle);
      else listen();
    });
    return () => {
      controller.abort();
      clearInterval(timer);
      clearTimeout(pause);
      stopSpeaking();
      drop();
    };
  }, [active, paying, request, recorder, session, attempt, language, caption, activity, name]);

  const beats = said?.beats ?? (caption && captionBeats(caption, attempt, language, name));
  const line: Answer | null = beats?.[said?.at ?? 0] ?? null;
  // The strip keeps room for this one, so that no button moves between two beats.
  const longest = beats?.reduce((most, { text }) => (text.length > most.length ? text : most), '') ?? '';
  const sayAgain = beats && beats.some((beat) => sourceOf(beat, language) !== undefined)
    ? () => setRequest({ replay: beats }) : undefined;
  return {
    phase, mode, line, longest, active, stopped, start, toggle, interrupt, sayAgain, activity, lastActivity,
    finish: () => finishNow.current(),
    wake: () => { activity(); if (phase === 'rest') setRequest({}); },
  };
}

const reply = (id: ReplyId, language: Language): Answer => ({
  text: replies[id][language],
  clip: replyClip(id),
});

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
    learnerChoices: [...new Set(session.events.filter(event => event.type === 'chose').map(event => event.field))],
  };
}
