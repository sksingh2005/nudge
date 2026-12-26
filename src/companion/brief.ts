import { railStrings, strings, type Language } from '@/i18n/strings';
import { replies } from '@/companion/replies';
import { monthIndex, type Attempt } from '@/recipe/attempt';
import { describe, fill, fillGoal, formatInr } from '@/recipe/describe';
import { selectedRail, waitlistPosition } from '@/recipe/rail';
import type { Step } from '@/recipe/types';
import { visibleMistakes, totalInr, type Session } from '@/session/session';

/** What the brief says while a choice is wrong. */
const alarm = 'SOMETHING IS WRONG NOW.';

const approves = /ठीक|सही|बरोबर|योग्य|\b(right|correct|fine|okay|good)\b/i;
const objects = /नहीं|नाही|नको|गलत|ग़लत|चूक|चुकी|बदल|\b(not|wrong|change)\b|n[’']t\b/i;

const deniesMistake = /कुछ ग़?लत नहीं|कोई गलती नहीं|काहीही चुकलं नाही|nothing wrong/i;

const realRisk = 'A real app WOULD have sold this wrong ticket, and the money could have been lost.';
const deniesRisk = /(असली|खऱ्या|खरे|real) (ऐप|ॲप|अ‍ॅप|app)[^।.?!]*(नहीं|नाही|not|n[’']t|never)/i;

/** True when an answer hides a mistake that code has found, or says that a real app would have been safe. */
export const isFalseComfort = (answer: string, facts: string) =>
  (facts.includes(alarm) && (deniesMistake.test(answer) || (approves.test(answer) && !objects.test(answer)))) ||
  (facts.includes(realRisk) && deniesRisk.test(answer));

/**
 * The facts that the model may use to answer. Code has already decided what is
 * right and wrong here, so the model only has to put it into kind words.
 */
export function brief(attempt: Attempt, session: Session, language: Language) {
  const { goal, steps } = attempt.recipe;
  const t = strings[language];
  const step = steps.find(({ id }) => id === session.screen);
  const visible = visibleMistakes(session, attempt);
  const [broken] = visible;
  const consequence = broken ? fill(broken.whatIf, language, {
    chosen: describe(broken.field, session.choices[broken.field], attempt, language),
    wanted: describe(broken.field, attempt.wants[broken.field], attempt, language),
    total: formatInr(totalInr(session, attempt)),
  }) : '';
  const [title, shown, next] = step
    ? [step.title, describeScreen(step, attempt, session, language), step.hint]
    : session.screen === 'what-if'
      ? [sameInAll(t.whatIfTitle), `${consequence} ${attempt.recipe.id === 'bus' ? realRisk : ''} Here it did not happen, because this is practice. Button: "${t.goBack}".`, broken?.lines.consequence ?? replies.whatIf]
      : [sameInAll(t.todaysTask), `The practice has not started. Button: "${t.start}".`, goal.line];
  // The next step is to put a mistake right, wherever the learner is now.
  const wrong = session.screen === 'what-if' || session.screen === 'goal' ? [] : visible;
  const fixes = wrong.map(({ field }) => {
    const wanted = describe(field, attempt.wants[field], attempt, language);
    if (step?.kind === 'date' && session.choices[field] === attempt.initial[field] &&
      !session.events.some(event => event.type === 'chose' && event.field === field)) {
      const target = monthIndex(attempt.today, Number(attempt.wants[field]));
      const shown = session.calendar;
      const change = shown === undefined ? 'Slide the dates or open the calendar.' :
        shown === target ? 'The month is already visible.' :
          'First tap "' + (target > shown ? t.nextMonth : t.previousMonth) + '".';
      return 'The APP preselected ' + describe(field, session.choices[field], attempt, language) +
        '. Do not attribute this to the learner or call it a mistake. Gently guide them. ' + change + ' Choose ' + wanted + '.';
    }
    const how =
      step && 'field' in step && step.field === field
        ? `Tap ${wanted}`
        : step?.kind === 'review'
          ? `Tap "${t.change}" beside the ${field}, then choose ${wanted}`
          : `Go back with the arrow, then choose ${wanted}`;
    return `The chosen ${field} is ${describe(field, session.choices[field], attempt, language)}. That is not right for the goal, which needs ${wanted}. ${how}.`;
  });
  return [
    ...(fixes.length > 0 ? [`${alarm} If they ask whether it is right, the answer is no. ${fixes.join(' ')}`] : []),
    `Goal: ${fillGoal(goal.short, attempt, language)}.`,
    ...goal.facts.map(({ label, value }) => `${label[language]}: ${fillGoal(value, attempt, language)}.`),
    `Screen title: "${title[language]}".`,
    `Completed earlier selections: ${steps.slice(0, steps.findIndex(item => item.id === session.screen))
      .filter(item => 'field' in item && item.field in session.choices)
      .map(item => 'field' in item ? `${item.field}: ${describe(item.field, session.choices[item.field], attempt, language)}` : '').join('; ') || 'none'}. Do not ask to redo completed choices unless code identifies a mistake.`,
    shown,
    `What to do next: ${fixes.length > 0 ? fixes.join(' ') : fillGoal(next, attempt, language)}`,
    session.calendar === undefined
      ? 'The arrow at the top left goes back. The cross at the top right closes the practice.'
      : 'The cross beside the calendar title closes the calendar. The practice bar stays above it.',
  ].join('\n');
}

function describeScreen(step: Step, attempt: Attempt, session: Session, language: Language) {
  const t = strings[language];
  const rail = railStrings[language];
  const total = formatInr(totalInr(session, attempt));
  if ('field' in step) {
    const value = session.choices[step.field];
    const button = step.kind === 'date' ? step.search[language] : 'next' in step ? step.next?.[language] ?? t.goOn : t.goOn;
    if (step.kind === 'date' && session.calendar !== undefined) {
      const target = monthIndex(attempt.today, Number(attempt.wants[step.field]));
      const direction = target > session.calendar ? t.nextMonth : t.previousMonth;
      return 'The calendar is OPEN. ' + (target === session.calendar ? 'The goal month is visible.' :
        'Tap "' + direction + '" first.') + ' Picking the date closes the calendar.';
    }
    const chosen =
      value === undefined
        ? 'Nothing is chosen yet. The button to go on appears after a choice.'
        : `Chosen: ${describe(step.field, value, attempt, language)}. Button: "${button}".`;
    const next = attempt.recipe.steps[attempt.recipe.steps.indexOf(step) + 1];
    const destination = next?.kind === 'trip' ? 'the list of available buses' : next?.title[language];
    const after = destination ? ' After choosing correctly, tap "' + button + '" to see ' + destination + '.' : '';
    return `${options(step, attempt, language)} ${chosen}${after}`;
  }
  if (step.kind === 'review') {
    const choices = steps(attempt, session, language);
    if (attempt.recipe.steps.some(item => item.kind === 'pay')) {
      const booking = selectedRail(attempt, session.choices);
      const position = waitlistPosition(attempt, booking?.travelClass.id);
      const status = position === undefined ? 'Available for a confirmed berth' : `WL ${position}, waitlisted without a confirmed berth`;
      return `It lists ${choices}. Availability: ${status}. Total: ${total} including the booking fee. Beside each choice is "${t.change}". The button "${rail.toPayment}" opens practice payment.`;
    }
    return `It lists ${choices}. Total: ${total}. Beside each one is "${t.change}". The button "${fill(sameInAll(t.pay), language, { total })}" pays with pretend money.`;
  }
  if (step.kind === 'pay') return `Practice wallet. Total: ${total} including the booking fee. The button "${t.pay.replace('{total}', total)}" simulates payment. No real money or credentials.`;
  return `The booking is finished: ${steps(attempt, session, language)}, ${total}. Buttons: "${t.onceMore}" and "${t.enough}".`;
}

function options(step: Extract<Step, { field: string }>, attempt: Attempt, language: Language) {
  const t = strings[language];
  switch (step.kind) {
    case 'date':
      return 'Slide the date row left to see later dates or tap the calendar on its left to open a month. Tapping a day selects it.';
    case 'choose':
      return `${step.label[language]}: ${step.options.map(option => [option.label[language], option.code, option.detail?.[language]].filter(Boolean).join(', ')).join('; ')}.${step.search ? ' The learner can filter by station name or code.' : ' The passenger names are fictional.'}`;
    case 'rail':
      return `Choose a travel class on a train. SL means Sleeper, 3A means AC three tier. WL means waitlisted without a confirmed berth. Trains: ${step.trains.map(train => {
        const classes = train.classes.map(option => {
          const position = waitlistPosition(attempt, option.id);
          const status = position === undefined ? `${option.seats} available` : `WL ${position}`;
          return `${option.label[language]} (${option.code}), ${status}, ${formatInr(option.priceInr + (attempt.recipe.bookingFeeInr ?? 0))} total`;
        });
        return `${train.name[language]} (${train.number}), ${train.departs} to ${train.arrives}: ${classes.join('; ')}`;
      }).join('. ')}.`;
    case 'trip':
      return `Buses: ${step.trips
        .map((trip) =>
          [
            trip.name[language],
            `${trip.departs} to ${trip.arrives}`,
            trip.detail[language],
            trip.available ? formatInr(trip.priceInr) : t.soldOut,
          ].join(', '),
        )
        .join('; ')}. Any bus with free seats is fine.`;
    case 'seat':
      return `It shows the seats of the bus. White seats with a border are free. Grey seats are taken. Any free seat is fine.`;
  }
}

function steps(attempt: Attempt, session: Session, language: Language) {
  return attempt.recipe.steps
    .flatMap((step) =>
      'field' in step && step.field in session.choices
        ? [`${step.field}: ${describe(step.field, session.choices[step.field], attempt, language)}`]
        : [],
    )
    .join(', ');
}

const sameInAll = (text: string) => ({ hi: text, mr: text, en: text });
