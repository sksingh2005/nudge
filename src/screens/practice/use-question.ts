import { useFocusEffect } from 'expo-router';
import { useAudioRecorder } from 'expo-audio';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { canTalkOver, closeMicrophone, dropRecording, openMicrophone, permission, questionRecording } from '@/audio/microphone';
import { forgetRecording } from '@/audio/sound-file';
import { useCapture } from '@/audio/use-capture';
import { LiveTurn } from '@/audio/live';
import { setVoiceLevel } from '@/audio/speaking';
import { replyClip, voices } from '@/audio/spoken';
import { afterReply, enoughToStop, listenForSpeech, listenOver } from '@/audio/turn';
import { sourceOf, useVoice, type Said as VoiceSource } from '@/audio/use-voice';
import { speak, stopSpeaking } from '@/audio/voice';
import { askContext, type AskContext, type LastSaid, type Turn } from '@/companion/ask';
import { fetchAnswerVoice, fetchGuidance, sendDeliveryNote, sendQuestion } from '@/companion/ask-companion';
import type { DeliveryNote } from '@/companion/delivery-note';
import { captionBeats } from '@/companion/caption-text';
import { screenHelp, type HelpBeat } from '@/companion/screen-help';
import { withoutEcho } from '@/companion/echo';
import { replies, type ReplyId } from '@/companion/replies';
import { tapHaptic } from '@/haptics';
import { useName } from '@/learner';
import { strings, type Language } from '@/i18n/strings';
import { breath, readingTime, settle } from '@/motion';
import type { Point } from '@/recipe/types';
import { savePace, useMemory } from '@/companion/memory';
import { intervene, type Support } from '@/session/memory';
import type { Practice, PracticeAction } from '@/session/practice';
import { shouldSpeakUp, type Session } from '@/session/session';

type Answer = VoiceSource & { text: string; heard?: string; signature?: string; fallback?: Answer; point?: Point; correction?: HelpBeat['correction'] };
/** What the companion is saying, and which beat of it. */
type Said = { beats: Answer[]; at: number };

type Phase = 'idle' | 'opening' | 'listening' | 'thinking' | 'preparing' | 'speaking' | 'rest';
type Mode = 'off' | 'on' | 'blocked' | 'muted' | 'independent' | 'stopped';

export function useQuestion(practice: Practice, language: Language, paying: boolean, dispatch: React.Dispatch<PracticeAction>) {
  const { attempt, session, caption, support } = practice;
  const slow = useMemory()?.slow;
  const immediate = intervene(practice);
  // Keep routine tours available on replay while the learner explores.
  const hintsOnly = support === 2 && !caption?.highlight && !caption?.about &&
    attempt.recipe.steps.some(step => step.id === session.screen && ['choose', 'rail', 'trip', 'seat', 'date'].includes(step.kind)) &&
    /\/(welcome|right|kept)$/.test(caption?.rotation ?? '');
  const recorder = useAudioRecorder(questionRecording);
  const name = useName();
  const { id: recipeId, steps, rules } = attempt.recipe;
  const place = steps.findIndex(({ id }) => id === session.screen);
  const near = steps.slice(Math.max(0, place), place + 2);
  const corrects = near.some((step) => step.kind === 'review' || !('field' in step) || rules.some((rule) => 'field' in step && step.field === rule.field));
  useVoice(language, recipeId, [...near.map(({ id }) => id), ...(corrects ? rules.map(({ mistakeId }) => mistakeId) : [])], name);
  const [said, setSaid] = useState<Said | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [partial, setPartial] = useState('');
  const capture = useCapture();
  const useLive = useRef(Boolean(capture));
  const [mode, setMode] = useState<Mode>('off');
  const [focused, setFocused] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const active = focused && foreground;
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));
  const [request, setRequest] = useState<{ replay?: Answer[]; listen?: boolean; noteFor?: Session }>({});
  const [deliveryNote, setDeliveryNote] = useState<DeliveryNote | null>(null);
  const [draft, setDraft] = useState<DeliveryNote | null>();
  const dictating = request.noteFor === session && (recipeId === 'food' || recipeId === 'food-upi') && session.screen === 'delivery';

  function startNote() {
    activity();
    stopSpeaking();
    setSaid(null);
    setDraft(undefined);
    access.current = permission(true);
    setRequest({ noteFor: session });
  }

  function chooseNote(note: DeliveryNote | null) {
    setDeliveryNote(note);
    setDraft(undefined);
    if (dictating) setRequest({});
    activity();
  }
  const history = useRef<Turn[]>([]);
  const lastSpoken = useRef<(Said & { session: Session }) | null>(null);
  const pace = useRef(1);
  const quiet = useRef(false);
  const access = useRef<Promise<boolean> | null>(null);
  const enabled = useRef(false);
  const previous = useRef<{ session: Session; caption: Practice['caption']; request: typeof request } | null>(null);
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

  function changeSupport(level: Support) {
    dispatch({ type: 'support', level });
    if (level === 3) {
      quiet.current = true;
      enabled.current = false;
      stopSpeaking();
      setMode('independent');
      setRequest({});
    } else if (mode === 'independent') {
      if (session.screen !== 'goal') resumeMic();
      else {
        quiet.current = false;
        setMode('off');
      }
    }
  }

  function start() {
    if (support === 3) return changeSupport(3);
    if (mode !== 'off' && mode !== 'independent') return;
    quiet.current = false;
    access.current = permission();
    enabled.current = true;
    setMode('on');
  }

  function toggle() {
    if (mode === 'independent' && support === 3 && attempt.busMode !== 'explore') dispatch({ type: 'support', level: 1 });
    resumeMic();
  }

  function resumeMic() {
    tapHaptic();
    quiet.current = false;
    if (mode === 'independent' || mode === 'stopped') setSaid(null);
    enabled.current = !enabled.current;
    stopSpeaking();
    failures.current = 0;
    if (enabled.current) access.current = permission(true);
    setMode(enabled.current ? 'on' : 'muted');
    setRequest(mode === 'independent' ? { listen: true } : {});
  }

  function interrupt() {
    tapHaptic();
    quiet.current = false;
    stopSpeaking();
    enabled.current = true;
    failures.current = 0;
    access.current = permission(true);
    setMode('on');
    activity();
    setRequest({ listen: true });
  }

  useEffect(() => {
    if (!active || session.screen !== 'delivery') {
      setDraft(undefined);
      if (request.noteFor) setRequest({});
    }
  }, [active, session.screen, request.noteFor]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    pace.current = slow ? 0.8 : 1;
  }, [slow]);

  useEffect(() => {
    setDeliveryNote(null);
    setDraft(undefined);
    history.current = [];
    lastSpoken.current = null;
    unclear.current = failures.current = 0;
    margin.current = 8;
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
    let live: LiveTurn | undefined;
    let stopCapture: (() => Promise<void>) | undefined;
    const level = () => live ? live.level() : recorder.getStatus().metering;
    let opened = 0;
    /** Counts openings, so that one no longer wanted closes again. */
    let turn = 0;
    /** Set when the learner talks over the companion, to go on from there if it was only noise. */
    let cut: Said | null = null;
    let resumedAfterNoise: Answer | undefined;
    /** What this recording may have caught of the companion's voice. */
    let spoken: string[] = [];
    let voiced = 0;
    let saying: Said | null = null;
    const changed = previous.current?.caption !== caption;
    const replay = previous.current?.request !== request && request.replay;
    const listenRequested = previous.current?.request !== request && request.listen;
    let learnerHasFloor = Boolean(listenRequested);
    const moved = previous.current?.session !== session;
    previous.current = { session, caption, request };
    const prepared = caption && captionBeats(caption, attempt, language, name);
    if (changed || moved) setSaid(null);
    setPartial('');
    setPhase('idle');
    activity();

    function endNote(note: DeliveryNote | null) {
      if (signal.aborted) return;
      setDraft(note);
      setRequest({});
    }

    function block() {
      if (dictating) return endNote(null);
      enabled.current = false;
      setMode('blocked');
      setPhase('idle');
    }

    function lastBeat() {
      const last = lastSpoken.current;
      return last?.session === session ? last.beats[last.at] : undefined;
    }

    function contextForTurn(): AskContext {
      const last = lastBeat();
      const lastSaid: LastSaid | undefined = last?.clip ? { clip: last.clip } :
        last?.signature ? { text: last.text, signature: last.signature } : undefined;
      return { ...askContext(attempt, session, language), name, history: history.current, lastSaid };
    }

    async function reactToScreen() {
      if (!prepared || signal.aborted) return;
      // Keep corrections and unavailable choices on their code-selected recordings.
      // Payment lessons always say their checked words, which the ring also follows.
      const adaptable = !privateEntry && kind !== 'pay' && kind !== 'confirm' && attempt.recipe.picture !== 'upi' && (caption?.rotation && !caption.clip.includes('/unavailable/') || caption?.clip.includes('/says/'));
      if (!adaptable || attempt.recipe.purchase || attempt.recipe.id === 'maps') return play(prepared);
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
        if (!dictating && capture && useLive.current) {
          const input = new LiveTurn(language, text => {
            if (!unwanted()) setPartial(withoutEcho(text, spoken.join(' ')));
          });
          try {
            const stop = await capture(input.push, signal);
            if (unwanted()) return await stop().catch(() => {});
            live = input;
            stopCapture = stop;
            recording = true;
            opened = Date.now();
            ready();
            return;
          } catch {
            if (unwanted()) return;
            useLive.current = false;
            if (saying && !canTalkOver() && !learnerHasFloor) return failed();
          }
        }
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
      const stop = stopCapture;
      live?.cancel();
      live = stopCapture = undefined;
      pending.current = pending.current.then(() => stop ? stop().catch(() => {}) : dropRecording(recorder));
    }

    /** Opens the microphone while the companion speaks, so that the learner can cut in. */
    function listenWhileSpeaking() {
      if (privateEntry || !enabled.current || session.screen === 'goal' || (!useLive.current && !canTalkOver())) return;
      record(() => {
        const sample = listenOver(margin.current);
        timer = setInterval(() => {
          voiced = sample(level(), Date.now() - opened);
          if (voiced >= enoughToStop) return cutIn();
          // Start afresh now and then, or a question would come after many seconds of the companion's own voice.
          if (!live && voiced === 0 && Date.now() - opened > 8_000) {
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
      live?.start();
      activity();
      follow(true);
    }

    function follow(alreadySpeaking: boolean) {
      setPhase('listening');
      const sample = listenForSpeech(alreadySpeaking);
      // An explicit Done tap must not discard a short reply the meter missed.
      finishNow.current = () => void finish(true);
      timer = setInterval(() => {
        const db = level();
        setVoiceLevel(db);
        const result = sample(db, Date.now() - opened);
        if (result === 'speech') {
          activity();
          live?.start();
        }
        if (result === 'send') void finish(true);
        else if (result === 'discard' || Date.now() - lastActivity.current >= 60_000) void finish(false);
      }, 100);
    }

    /** The microphone may be open already, and closing it here would lose the learner's first words. */
    function listen(force = learnerHasFloor) {
      if (signal.aborted) return;
      cut = null;
      if (privateEntry || (!dictating && !enabled.current) || session.screen === 'goal' || (!force && immediate && shouldSpeakUp(session, attempt))) {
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
      // A courtesy or a retry prompt must not displace the instruction they may want repeated.
      if (!beats[at].clip?.startsWith('companion/') || beats[at].clip === replyClip('realFraud')) {
        lastSpoken.current = { beats, at, session };
      }
      cut = null;
      saying = { beats, at };
      const beat = beats[at];
      setSaid(saying);
      const isLast = at === beats.length - 1;
      const next = (wait: number) => {
        if (signal.aborted) return;
        activity();
        // She had just begun, so keep her first words.
        if (recording && voiced >= 2) return cutIn();
        pause = setTimeout(() => isLast ? listen() : play(beats, at + 1), wait);
      };
      const source = sourceOf(beat, language);
      if (source === undefined) return next(readingTime(beat.text));
      setPhase('speaking');
      // A long recording would be mostly the companion's own voice.
      if (at === 0 || !recording || (!live && Date.now() - opened > 4_000)) {
        drop();
        listenWhileSpeaking();
      }
      spoken.push(beat.text);
      const began = Date.now();
      // Sound that ends at once did not play, so leave time to read instead.
      speak(source, played => {
        if (!played && beat.fallback && !signal.aborted) return play([beat.fallback]);
        next(!played || Date.now() - began < 300 ? readingTime(beat.text) : breath);
      }, pace.current);
    }

    async function finish(send: boolean) {
      if (!recording) return;
      recording = false;
      clearInterval(timer);
      const input = live;
      const stop = stopCapture;
      live = stopCapture = undefined;
      setPartial('');
      if (send) setPhase('thinking');
      const closing = input && stop ? stop().then(() => {
        if (!send || signal.aborted) { input.cancel(); return null; }
        return input.finish(signal);
      }).catch(() => { input.cancel(); return null; }) : closeMicrophone(recorder).catch(() => null);
      pending.current = closing.then(() => {});
      const file = await closing;
      if (input && !send) return listen();
      if (!file) return signal.aborted ? undefined : block();
      const forget = () => { if (typeof file === 'string') forgetRecording(file); };
      if (!send || signal.aborted) {
        forget();
        if (dictating) return endNote(null);
        return listen();
      }
      setPhase('thinking');
      const context = { ...contextForTurn(), ...(spoken.length > 0 && { spoken: spoken.join(' ').slice(-1_500) }) };
      if (dictating) {
        if (typeof file !== 'string') return endNote(null);
        const note = await sendDeliveryNote(file, askContext(attempt, session, language), signal).catch(() => null).finally(forget);
        return endNote(note);
      }
      const result = await sendQuestion(file, context, signal).catch(() => null).finally(forget);
      if (signal.aborted) return;
      if (!result || result.kind === 'hint') {
        const retry = { ...reply('retry', language), heard: result?.heard };
        if (++failures.current === 1) return play([retry]);
        setSaid({ beats: [retry], at: 0 });
        return listen();
      }
      failures.current = 0;
      await respond(result);
    }

    async function respond(result: Exclude<Awaited<ReturnType<typeof sendQuestion>>, { kind: 'hint' }>) {
      const isUnclear = result.kind === 'reply' && afterReply(result.reply) === 'askAgain';
      if (cut && result.kind === 'reply' && result.reply === 'notHeard') {
        // It was a noise, or the companion's own voice, so go on from the same place.
        margin.current = Math.min(26, margin.current + 6);
        const interrupted = cut.beats[cut.at];
        if (resumedAfterNoise === interrupted) return listen();
        resumedAfterNoise = interrupted;
        return play(cut.beats, cut.at);
      }
      unclear.current = isUnclear ? unclear.current + 1 : 0;
      if (unclear.current > 1) return listen();
      if (result.kind === 'acknowledge') {
        // A nod can move a tour forward, but never changes a choice or takes a step.
        if (cut && cut.at + 1 < cut.beats.length) {
          const { beats, at } = cut;
          pause = setTimeout(() => play(beats, at + 1), breath);
          return;
        }
        return listen();
      }
      if (result.kind === 'pace') {
        savePace(result.pace === 'slow');
        pace.current = result.pace === 'slow' ? 0.8 : 1;
        // A manual interruption creates a new turn. Resume the highlighted
        // thought there too, unless the learner has since changed the screen.
        const last = lastSpoken.current;
        return last?.session === session ? play(last.beats, last.at) : play(prepared);
      }
      if (result.kind === 'independent') {
        dispatch({ type: 'support', level: 3 });
        quiet.current = true;
        enabled.current = false;
        setMode('independent');
        setPhase('idle');
        setSaid({ beats: [{ text: strings[language].tryAlone }], at: 0 });
        return;
      }
      if (result.kind === 'help') {
        const help = screenHelp(attempt, session, language, lastBeat()?.clip, name);
        if (!help.length) return play([reply('unclear', language)]);
        dispatch({ type: 'replayHelp' });
        return play([{ ...help[0], heard: result.heard }, ...help.slice(1)]);
      }
      if (result.kind === 'repeat') {
        const last = lastSpoken.current;
        return play(last?.session === session ? [last.beats[last.at]] : prepared ?? [reply('unclear', language)]);
      }
      if (result.kind === 'reply') {
        const action = afterReply(result.reply);
        if (action === 'mute') {
          quiet.current = true;
          enabled.current = false;
          history.current = [];
          lastSpoken.current = null;
          setMode('stopped');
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
      if (dictating) {
        const allowed = await access.current;
        if (!signal.aborted) allowed ? listen(true) : endNote(null);
        return;
      }
      if (!privateEntry && enabled.current && !(await access.current) && !signal.aborted) block();
      if (signal.aborted) return;
      if (listenRequested) listen(true);
      else if (replay) play(replay);
      else if (changed && prepared && !quiet.current && !hintsOnly) pause = setTimeout(() => void reactToScreen(), settle);
      else listen();
    });
    return () => {
      controller.abort();
      clearInterval(timer);
      clearTimeout(pause);
      stopSpeaking();
      drop();
    };
  }, [active, paying, request, dictating, recorder, capture, session, attempt, language, caption, activity, name, immediate, hintsOnly, dispatch]);

  const showCue = mode !== 'independent' || caption?.about || caption?.rotation?.endsWith('/unavailable') || session.screen === 'what-if' ||
    steps.some(step => step.id === session.screen && ['pin', 'receipt', 'ticket'].includes(step.kind));
  const preparedBeats = caption && captionBeats(caption, attempt, language, name);
  const beats = said?.beats ?? (showCue && !hintsOnly ? preparedBeats : null);
  const line: Answer | null = beats?.[said?.at ?? 0] ?? null;
  // The strip keeps room for this one, so that no button moves between two beats.
  const longest = beats?.reduce((most, { text }) => (text.length > most.length ? text : most), '') ?? '';
  const hasHint = useMemo(() => screenHelp(attempt, session, language).length > 0, [attempt, session, language]);
  const askHint = hasHint ? () => {
    activity();
    const last = lastSpoken.current;
    const clip = last?.session === session ? last.beats[last.at].clip : undefined;
    dispatch({ type: 'replayHelp' });
    setRequest({ replay: screenHelp(attempt, session, language, clip, name) });
  } : undefined;
  const replayable = said?.beats ?? preparedBeats;
  const sayAgain = replayable && replayable.some((beat) => sourceOf(beat, language) !== undefined)
    ? () => {
        if (support === 3) dispatch({ type: 'replayHelp' });
        setRequest({ replay: replayable });
      } : undefined;
  return {
    phase, mode, partial, line, longest, active, stopped: mode === 'stopped' || mode === 'independent',
    deliveryNote, draft, dictating, startNote, chooseNote, cancelNote: () => setRequest({}),
    start, changeSupport, toggle, interrupt, sayAgain, askHint, activity, lastActivity,
    finish: () => finishNow.current(),
    wake: () => { activity(); if (phase === 'rest') setRequest({}); },
  };
}

const reply = (id: ReplyId, language: Language): Answer => ({
  text: replies[id][language],
  clip: replyClip(id),
});
