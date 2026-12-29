import { profiles } from '@/i18n/profiles';
import { across, localized } from '@/i18n/localize';
import { railStrings, strings, type Language } from '@/i18n/strings';
import { replies } from '@/companion/replies';
import { monthIndex, type Attempt } from '@/recipe/attempt';
import { describe, fill, fillGoal, formatInr, payee, purchaseDetails } from '@/recipe/describe';
import { deliveryNotes } from '@/companion/delivery-note';
import { foodBill } from '@/recipe/food';
import { payName } from '@/recipe/pay-home';
import { selectedRail, waitlistPosition } from '@/recipe/rail';
import { currentProduct, products, shop } from '@/recipe/shopping';
import type { ChooseStep, Step } from '@/recipe/types';
import { visibleMistakes, totalInr, type Session } from '@/session/session';

function travelButton(step: Step | undefined, session: Session, language: Language) {
  if (!step || (step.kind !== 'date' && step.kind !== 'trip' && step.kind !== 'seat') ||
      session.choices[step.field] === undefined || session.calendar !== undefined) return;
  return step.kind === 'date' ? step.search[language] : strings[language].goOn;
}

/** Answer narrow navigation questions from the controls currently visible. */
export function travelAnswer(heard: string, attempt: Attempt, session: Session, language: Language) {
  const question = heard.trim().replace(/[?.!।]+$/, '').toLowerCase();
  const step = attempt.recipe.steps.find(item => item.id === session.screen);
  if (step?.kind === 'date' && language !== 'hi' && language !== 'mr' && language !== 'en' &&
      /^(?:ମୁଁ ଏବେ ବି ତାରିଖ ବଦଳାଇ ପାରିବି କି|தேதியை இன்னும் மா(?:த்த|ற்ற) முடியுமா|ఇంకా తేదీ మార్చుకోవచ్చా|তারিখটা এখনও বদলানো যাবে|ಇನ್ನೂ ದಿನಾಂಕ ಬದಲಿಸಬಹುದಾ|ഇനിയും തീയതി മാറ്റാമോ|હજી તારીખ બદલી શકાય|ਕੀ ਮੈਂ ਅਜੇ ਵੀ ਤਾਰੀਖ ਬਦਲ ਸਕਦ[ਾੀ] ਹਾਂ)$/u.test(question)) {
    return profiles[language].tone;
  }
  if (step?.kind === 'date' && /^(?:(?:फिर |अब )?तारीख कहा[ँं] से बदलू[ँं]|(?:मग )?तारीख कुठून बदलू|where (?:do|can) i change (?:it|the date)(?: then)?)$/.test(question)) {
    if (session.calendar === undefined) {
      return localized({
        hi: 'तारीखों के पास बाईं तरफ़ कैलेंडर है। उसी पर दबा दीजिए।',
        mr: 'तारखांच्या डावीकडे कॅलेंडर आहे. त्यावर टॅप करा.',
        en: 'Tap the little calendar just before the dates.',
      })[language];
    }
    const target = monthIndex(attempt.today, Number(attempt.wants[step.field]));
    if (target !== session.calendar) {
      const next = target > session.calendar;
      return localized({
        hi: next ? 'महीने के दाईं तरफ़ वाला तीर दबाइए।' : 'महीने के बाईं तरफ़ वाला तीर दबाइए।',
        mr: next ? 'महिन्याच्या उजवीकडचा बाण दाबा.' : 'महिन्याच्या डावीकडचा बाण दाबा.',
        en: next ? 'Tap the arrow to the right of the month.' : 'Tap the arrow to the left of the month.',
      })[language];
    }
    return localized({
      hi: 'महीना सही है। अब कैलेंडर में जिस दिन जाना है, उस पर दबाइए।',
      mr: 'महिना बरोबर आहे. ज्या दिवशी जायचंय त्या तारखेवर टॅप करा.',
      en: 'We’re in the right month. Tap the day you want to travel.',
    })[language];
  }
  if (!/^(?:(?:अब )?कौन ?सा बटन (?:दबाऊँ|दबाऊं|दबाना है)|(?:आता )?कोणतं बट[णन] दाबू|(?:which|what) button (?:do|should) i (?:tap|press)(?: now)?)$/.test(question)) return;
  const label = travelButton(step, session, language);
  if (!label || visibleMistakes(session, attempt).length) return;
  if (language === 'hi') return `नीचे ${label} वाला बटन दबा दीजिए।`;
  if (language === 'mr') return `खाली ${label} वर टॅप करा.`;
  return `Tap ${label} at the bottom.`;
}

/** What the brief says while a choice is wrong. */
const alarm = 'SOMETHING IS WRONG NOW.';

const approves = /சரிதான்|సరైనది|ঠিক আছে|ಸರಿಯಾಗಿದೆ|ശരിയാണ്|બરાબર છે|ਠੀਕ ਹੈ|ठीक|सही|बरोबर|योग्य|\b(right|correct|fine|okay|good)\b/i;
const objects = /இல்லை|மாற்ற|மாத்த|కాదు|మార్చ|না|বদল|ಇಲ್ಲ|ಬದಲ|അല്ല|മാറ്റ|નથી|બદલ|ਨਹੀਂ|ਬਦਲ|नहीं|नाही|नको|गलत|ग़लत|चूक|चुकी|बदल|\b(not|wrong|change)\b|n[’']t\b/i;

const deniesMistake = /தப்பு இல்லை|தவறு இல்லை|తప్పు లేదు|ভুল হয়নি|ತಪ್ಪಿಲ್ಲ|തെറ്റില്ല|ભૂલ નથી|ਗਲਤੀ ਨਹੀਂ|कुछ ग़?लत नहीं|कोई गलती नहीं|काहीही चुकलं नाही|nothing wrong/i;

const realRisk = 'A real app WOULD have done this, and the money could have been lost.';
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
  const { id, picture } = attempt.recipe;
  const outcome = steps.some((item) => item.kind === 'pin' && item.balance)
    ? 'Telling a caller a PIN could expose the account. No PIN was shared and no money moved.'
    : picture === 'upi' ? `It shows a payment that went wrong. ${realRisk}`
    : picture === 'shopping' || picture === 'food' ? 'It shows what would have gone wrong with the order. This is practice, and nothing was bought.'
    : id === 'bus' ? realRisk : '';
  const [title, shown, next] = step
    ? step.kind === 'recipient' && session.choices.recipient
      ? [sameInAll(t.checkName), describeScreen(step, attempt, session, language), sameInAll(t.goOn)]
      : [step.title, describeScreen(step, attempt, session, language), step.hint]
    : session.screen === 'what-if'
      ? [sameInAll(t.whatIfTitle), `${consequence} ${outcome} Here it did not happen, because this is practice. Button: "${t.goBack}".`, broken?.lines.consequence ?? replies.whatIf]
      : [sameInAll(t.todaysTask), `The practice has not started. Button: "${t.start}".`, goal.line];
  // The next step is to put a mistake right, wherever the learner is now.
  const wrong = session.screen === 'what-if' || session.screen === 'goal' ? [] : visible;
  const fixes = wrong.map(({ field }) => {
    const wanted = describe(field, attempt.wants[field], attempt, language);
    if (step?.kind === 'date' && session.choices[field] === attempt.initial[field] &&
      !session.events.some(event => event.type === 'chose' && event.field === field)) {
      const target = monthIndex(attempt.today, Number(attempt.wants[field]));
      const shown = session.calendar;
      const change = shown === undefined ? 'Tap the calendar icon. Inside the calendar only the arrows beside the month change months.' :
        shown === target ? 'The month is already visible.' :
          'First tap "' + (target > shown ? t.nextMonth : t.previousMonth) + '".';
      return 'The APP preselected ' + describe(field, session.choices[field], attempt, language) +
        '. Do not attribute this to the learner or call it a mistake. Gently guide them. ' + change + ' Choose ' + wanted + '.';
    }
    if (field === 'recipient') {
      return 'The bank shows Reena, but the goal is Meena. ' + (step?.kind === 'confirm' || step?.kind === 'recipient'
        ? 'Tap "' + t.change + '" by the name and compare the details with the practice slip.'
        : 'Go back to the name and check the practice slip.');
    }
    if (field === 'caller') return 'The caller wants the PIN. Go back to the call if needed and choose "' + wanted + '". Never tell a caller the PIN or balance.';
    if (picture === 'food' && field === 'quantity') {
      const count = Number(session.choices.quantity);
      const edit = step?.kind === 'review' ? 'Tap "' + t.change + '" next to the quantity first. ' :
        step?.id === 'quantity' || step?.id === 'dish' ? '' : 'Go back to the cart first. ';
      return `The count is ${count}, but the goal needs two. ${edit}Tap ${count > 2 ? 'minus' : 'plus'} until it reads two. The number itself is not a button.`;
    }
    const how =
      step && 'field' in step && step.field === field
        ? step.kind === 'amount' ? `Erase it and type ${wanted}` : `Tap ${wanted}`
        : step?.kind === 'review'
          ? `Tap "${t.change}" beside the ${field}, then choose ${wanted}`
          : (step?.kind === 'confirm' && attempt.recipe.purchase) || (step?.id === 'method' && picture === 'shopping')
            ? `Tap "${t.change}" beside that detail, then choose ${wanted}`
          : step?.kind === 'confirm'
            ? `Tap "${t.change}" beside the amount, then type ${wanted}`
          : `Go back with the arrow, then choose ${wanted}`;
    return `The chosen ${field} is ${describe(field, session.choices[field], attempt, language)}. That is not right for the goal, which needs ${wanted}. ${how}.`;
  });
  // A screen's opening hint often asks for the very choice they just made.
  const button = id === 'maps' && step?.kind === 'choose' && session.choices[step.field] !== undefined
    ? step.next?.[language] : travelButton(step, session, language);
  const instruction = button
    ? `The selection is complete. The button at the bottom is "${button}". If asked which button, say only its name and location.`
    : fillGoal(next, attempt, language);
  return [
    ...(fixes.length > 0 ? [`${alarm} If they ask whether it is right, the answer is no. ${fixes.join(' ')}`] : []),
    attempt.busMode === 'explore'
      ? 'Free bus practice. The learner chose this route. Any available date, bus and seat are fine. Explain tradeoffs when asked.'
      : `Goal: ${fillGoal(goal.short, attempt, language)}.`,
    ...goal.facts.map(({ label, value }) => `${label[language]}: ${fillGoal(value, attempt, language)}.`),
    `Screen title: "${title[language]}".`,
    ...(attempt.wants.date !== undefined && session.choices.date === attempt.wants.date && step?.kind === 'trip' &&
      steps[steps.indexOf(step) - 1]?.kind === 'date' ? [
      `The selected travel date already matches the goal: ${describe('date', attempt.wants.date, attempt, language)}. If they ask about choosing this same day, say it is already set and they can stay here. Never direct them back to select it again. There is no date button on this bus list. Only for a DIFFERENT date, the top-left back arrow returns to the date picker.`,
    ] : []),
    `Completed earlier selections: ${steps.slice(0, steps.findIndex(item => item.id === session.screen))
      .filter(item => 'field' in item && item.field in session.choices)
      .map(item => 'field' in item ? `${item.field}: ${describe(item.field, session.choices[item.field], attempt, language)}` : '').join('; ') || 'none'}. Do not ask to redo completed choices unless code identifies a mistake.`,
    shown,
    `What to do next: ${fixes.length > 0 ? fixes.join(' ') : instruction}`,
    session.calendar === undefined
      ? 'The arrow at the top left goes back. The cross at the top right closes the practice.'
      : 'The cross beside the calendar title closes the calendar. The practice bar stays above it.',
  ].join('\n');
}

function describeScreen(step: Step, attempt: Attempt, session: Session, language: Language) {
  const t = strings[language];
  const rail = railStrings[language];
  const total = formatInr(totalInr(session, attempt));
  const name = payee(attempt, session.choices, language);
  if (attempt.recipe.id === 'maps') {
    const context = 'Fictional map only. No GPS, messages or contacts. Never request a real address or location. ';
    if (step.kind === 'receipt') return context + step.hint[language];
    if (step.kind === 'choose') {
      const selected = session.choices[step.field];
      return context + [step.title[language], step.label[language], step.hint[language],
        ...step.options.map(o => [o.label[language], o.detail?.[language]].filter(Boolean).join(' ')),
        selected === undefined ? 'Choose first' : 'Selected ' + describe(step.field, selected, attempt, language),
        step.next?.[language]].join('. ');
    }
  }
  if (attempt.recipe.picture === 'food') {
    const bill = foodBill(session.choices);
    const summary = attempt.recipe.steps.flatMap(s => {
      if (s.kind !== 'choose' || !(s.field in session.choices)) return [];
      if (!bill.items && s.field !== 'restaurant') return [];
      const selected = s.options.find(o => o.id === session.choices[s.field]);
      const source = session.events.some(e => e.type === 'chose' && e.field === s.field) ? 'Selected' : 'App default';
      return [`${source} ${s.field} ${selected?.label[language]} ${selected?.detail?.[language] ?? ''}`];
    }).join(', ');
    const amounts = bill.items ? `Food ₹${bill.items}, delivery ₹${bill.delivery}, packaging ₹${bill.packing}, optional tip ₹${bill.tip}. Total ${total}.` : 'Cart empty.';
    if (step.kind === 'receipt') return `Practice complete. No food or money changed hands. ${summary}. ${amounts}`;
    if (step.kind === 'review' && session.choices.method === 'upi') return `${summary}. ${amounts} Review the order before opening practice UPI.`;
    if (step.kind === 'review') return `${summary}. ${amounts} Change any row or place a practice order. No PIN.`;
    if (step.kind === 'choose') {
      if (step.id === 'quantity') return `${summary}. ${amounts} Plus and minus adjust the count. When it is two, tap "${step.next?.[language]}".`;
      const options = step.options.filter(o => step.id !== 'dish' || o.id !== 'rice' || session.choices.restaurant === 'rice');
      const help = step.id === 'restaurant' ? 'Tap a restaurant directly or search locally.' :
        step.id === 'dish' ? (bill.items
          ? `Replace changes the dish. Plus and minus change quantity. View cart shows food subtotal ₹${bill.items} before fees. If two veg thalis are selected, open the cart.`
          : 'No dish has been added yet. Tap Add below Veg thali. The Veg only filter hides chicken.') :
        step.id === 'method' ? 'Cash on delivery means paying in cash when the food arrives, with no payment now. UPI means paying now. For a question about the meaning or timing, just explain this difference without suggesting a tap.' :
        step.id === 'delivery' ? `Check the delivery address first. The note is optional. Tap either line or dictate one and confirm it: ${deliveryNotes.door[language]} / ${deliveryNotes.bell[language]} No personal details. Nothing is sent to a driver.` :
        'Choose an option then continue.';
      return `${help} Options: ${options.map(o => o.label[language] + (o.priceInr ? ' ₹' + o.priceInr : '')).join(', ')}. ${summary}. ${amounts} Next: ${step.next?.[language]}.`;
    }
  }
  if (attempt.recipe.picture === 'shopping') {
    if (step.kind === 'choose') return shoppingScreen(step, attempt, session, language);
    if (step.kind === 'receipt') {
      const payment = session.choices.method === 'cod'
        ? `Cash on delivery means nothing is due now. The simulated amount at delivery is ${total}.`
        : `The simulated UPI payment of ${total} is complete.`;
      return `The practice order is placed. ${payment} Nothing will be shipped. On real shopping apps, My Orders shows tracking and eligible returns. Buttons: "${t.onceMore}" and "${t.enough}".`;
    }
  }
  if (step.kind === 'recipient') {
    if (session.choices.recipient) return 'The name on the account is ' + name + '. Compare with Meena. Buttons: ' + t.change + ', ' + t.goOn + '.';
    return 'Use only the invented ' + ({ mobile: 'ten-digit mobile number', address: 'UPI ID including the at sign', bank: 'account number and IFSC branch code' })[step.method] +
      ' printed at the top of this page, beside the words "' + t.slip + '". If asked where the details are, point there. Never ask for real details. To see the name, tap ' + (step.method === 'mobile' ? t.ok : t.verifyName) + '.';
  }
  if (step.kind === 'caller') return 'The call is a FRAUD. The caller is NOT from the bank and only pretends to be. If asked whether the call or the caller is real, say no, it is a fraud, because a bank never asks for a PIN. Never call it safe. Never share a PIN or balance. Choose "' + step.decline[language] + '" instead of "' + step.accept[language] + '".';
  if (step.kind === 'amount') {
    const typed = session.choices[step.field];
    return `It shows the recipient’s name, ${name}, and a keypad for the amount. ${typed === undefined ? 'Nothing is typed yet.' : `Typed: ${formatInr(Number(typed))}.`} The arrow key erases. The green tick goes on. No money goes from this page.`;
  }
  if (step.kind === 'request') {
    return `A message from a stranger, "${step.from[language]}", says: "${step.message[language]}" This is a pretend scam, shown for practice. The learner expects no refund. A PIN is never needed to receive money, and entering it would send ${total} away. Buttons: "${step.accept[language]}" and "${step.decline[language]}". The right one is "${step.decline[language]}".`;
  }
  if ('field' in step) {
    const value = session.choices[step.field];
    const button = step.kind === 'date' ? step.search[language] : 'next' in step ? step.next?.[language] ?? t.goOn : t.goOn;
    if (step.kind === 'date' && session.calendar !== undefined) {
      if (attempt.wants[step.field] === undefined) return 'The calendar is OPEN. Use arrows to change months. Tap any available date to select it and close the calendar.';
      const target = monthIndex(attempt.today, Number(attempt.wants[step.field]));
      const direction = target > session.calendar ? t.nextMonth : t.previousMonth;
      return 'The calendar is OPEN. Only arrows change the month. ' + (target === session.calendar ? 'The goal month is visible.' :
        'Tap "' + direction + '" first.') + ' Picking the date closes the calendar.';
    }
    const chosen =
      value === undefined
        ? 'Nothing is chosen yet. The button to go on appears after a choice.'
        : `Chosen: ${describe(step.field, value, attempt, language)}. Button: "${button}".`;
    const next = attempt.recipe.steps[attempt.recipe.steps.indexOf(step) + 1];
    const destination = next?.kind === 'trip' ? 'the list of available buses' :
      next?.kind === 'seat' ? 'the available seats' : next?.kind === 'review' ? 'the booking details' : next?.title[language];
    const after = destination ? (value === undefined ? ' After choosing, tap "' : ' Tap "') + button + '" to see ' + destination + '.' : '';
    return `${options(step, attempt, language)} ${chosen}${after}`;
  }
  if (step.kind === 'review') {
    const choices = steps(attempt, session, language);
    if (attempt.recipe.id === 'gas' && session.choices.method === 'cod') {
      return `Review this practice refill: ${choices}. Nothing due now. Pay ${total} in cash on delivery. Tap "${shop.place[language]}" to book. No PIN.`;
    }
    if (attempt.recipe.picture === 'train') {
      const booking = selectedRail(attempt, session.choices);
      const position = waitlistPosition(attempt, booking?.travelClass.id);
      const status = position === undefined ? 'Available for a confirmed berth' : `WL ${position}, waitlisted without a confirmed berth`;
      return `It lists ${choices}. Availability: ${status}. Total: ${total} including the booking fee. Beside each choice is "${t.change}". The button "${rail.toPayment}" opens practice payment.`;
    }
    return `It lists ${choices}. Total: ${total}. Beside each one is "${t.change}". The button "${rail.toPayment}" opens practice payment.`;
  }
  if (step.kind === 'pay') return `Choose a UPI app. Tap "${payName[language]}" to review ${total} for ${name}. No money has moved. No real money or credentials.`;
  switch (step.kind) {
    case 'pay-home':
      return 'Payment app home. Choose ' + step.tiles[step.target][language] + '. No money moves. Options: ' + Object.values(step.tiles).map(tile => tile[language]).join(', ') + '. Also on the page: a search bar, people who were paid before, and the learner\'s own page. None is needed today.';
    case 'scan':
      return `A pretend camera faces the shop's QR code, a square pattern that tells the app which shop to pay. Reading it only brings up the shop's name, and sends no money. Button: "${step.point[language]}".`;
    case 'confirm':
      if (attempt.recipe.purchase) {
        const details = purchaseDetails(attempt, session.choices, language)
          .map(({ label, value, detail }) => [label, value, detail].filter(Boolean).join(', ')).join('; ');
        const recipient = attempt.recipe.picture === 'shopping' ? 'shop' : 'provider';
        return `Review the ${recipient} ${name}, amount ${total}, and selected details: ${details}. Use "${t.change}" beside the relevant detail to edit it. "${fill(sameInAll(t.sendPay), language, { total })}" opens the practice PIN. No money has moved.`;
      }
      return `It shows who gets the money, ${name}, and the amount, ${total}. No money has gone yet. ${session.choices.recipient ? "The name can also be changed. " : ""}${attempt.recipe.picture === 'upi' ? `Beside the amount is "${t.change}".` : "The fare is fixed. Go back to change the booking."} The button "${fill(sameInAll(t.sendPay), language, { total })}" opens the PIN page.`;
    case 'pin':
      return (step.balance ? 'This only checks your balance. No money moves. Never tell a caller your PIN or balance.'
        : 'This would send ' + total + ' to ' + (attempt.recipe.steps.find(item => item.kind === 'request')?.from[language] ?? name) + '.') +
        ' A PIN is used to send money or check a balance. You never enter a PIN to RECEIVE money. Use only the printed practice PIN. Never disclose or request a PIN.';
    case 'receipt':
      if (attempt.recipe.id === 'gas' && session.choices.method === 'cod') return `Practice refill booked. No money paid. ${total} would be due in cash on delivery. No PIN. No real delivery.`;
      if (attempt.recipe.id === 'doctor') return `Practice visit confirmed: ${steps(attempt, session, language)}. Fee ${total} paid in practice. No real appointment.`;
      if (step.balanceInr !== undefined) return 'The practice balance is ' + formatInr(step.balanceInr) + '. No money moved. Keep the PIN and balance private. Buttons: ' + t.onceMore + ', ' + t.enough + '.';
      return attempt.recipe.steps.some(({ kind }) => kind === 'request')
        ? `The request was declined and no money was lost. Buttons: "${t.onceMore}" and "${t.enough}".`
        : `The practice payment is finished: ${total} to ${name}. The green tick marks a successful payment. In a real app, if the tick does not come, do not pay again. Look in the list of old payments first, and ask the recipient. Buttons: "${t.onceMore}" and "${t.enough}".`;
  }
  return `The booking is finished: ${steps(attempt, session, language)}, ${total}. Buttons: "${t.onceMore}" and "${t.enough}".`;
}

function shoppingScreen(step: ChooseStep, attempt: Attempt, session: Session, language: Language) {
  const total = formatInr(totalInr(session, attempt));
  const chosen = step.options.find(option => option.id === session.choices[step.field]);
  const next = step.next?.[language];
  if (step.id === 'product') {
    const catalog = Object.values(products).map(item => `${item.name[language]} at ${formatInr(item.price)}, ${item.rating[language]}`);
    return `Search box at the top: "${shop.search[language]}". Type a product name or tap a search suggestion. The catalog contains ${catalog.join('; ')}. The text being typed stays on the phone. Select a product, then tap "${shop.view[language]}" to inspect it. This does not place an order.`;
  }
  if (step.id === 'colour') {
    const id = currentProduct(session.choices.product);
    const item = products[id];
    const values = `${item.name[language]}, ${item.fabric[language]}, ${item.rating[language]}. Price is ${formatInr(item.price)}. The crossed-out previous price is ${formatInr(item.previous)}. ${item.delivery[language]}. ${item.returns[language]}.`;
    return id === 'silk'
      ? `${values} Tap a detail row to hear it explained. This product is for comparison. Use "${shop.back[language]}" to find the one that fits the goal.`
      : `${values} The colours are ${step.options.map(option => option.label[language]).join(' and ')}. ${chosen ? 'Selected: ' + chosen.label[language] + '.' : 'No colour is selected.'} Tap a detail row to hear it explained. "${next}" saves the item to the practice cart without making a payment.`;
  }
  const details = purchaseDetails(attempt, session.choices, language)
    .filter(({ id }) => id !== 'method')
    .map(({ label, value, detail }) => [label, value, detail].filter(Boolean).join(', ')).join('; ');
  if (step.id === 'method') {
    return `Review the order: ${details}. Total ${total} with free delivery. Choose "${shop.cash[language]}" to pay at delivery. "${shop.place[language]}" then places the practice order without a PIN. Or choose "${shop.online[language]}" and tap "${shop.pay[language]}" to confirm payment in Seekho Pay. ${chosen ? 'Selected: ' + chosen.label[language] + '.' : 'No method is selected.'}`;
  }
  const choices = step.options.map(option => [option.label[language], option.detail?.[language]].filter(Boolean).join(', ')).join('; ');
  return step.id === 'delivery'
    ? `Choose from fictional saved addresses: ${choices}. ${chosen ? 'Selected: ' + chosen.label[language] + '.' : 'No address is selected.'} Tap "${next}" to review the order.`
    : `The cart shows ${details}, free delivery, and total ${total}. Choose ${choices}. The total updates with quantity. Tap "${next}" after selecting.`;
}

function options(step: Exclude<Extract<Step, { field: string }>, { kind: 'amount' | 'request' | 'recipient' | 'caller' }>, attempt: Attempt, language: Language) {
  const t = strings[language];
  switch (step.kind) {
    case 'date':
      return 'The calendar is CLOSED. The first item in the date row is a calendar icon. Tap this icon to open the month. Inside the calendar use the month arrows and tap a date. Swiping works only on the closed date row.';
    case 'choose':
      if (attempt.recipe.purchase) {
        const sample = step.sample ? ` ${step.sample.label[language]}: ${step.sample.value[language]}.` : '';
        return `${step.label[language]}: ${step.options.map(option => [option.label[language], option.detail?.[language]].filter(Boolean).join(', ')).join('; ')}.${sample} All details shown are fictional. No real account information is needed.`;
      }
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

const sameInAll = (text: string) => across(() => text);
