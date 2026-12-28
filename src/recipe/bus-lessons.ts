import { words } from './pay-home';
import type { ChooseStep, Recipe, Rule, Step, Variation } from './types';

// Opt-in practice keeps the original guided rotation and all Explore routes intact.
export const busLessons = {
  'bus-name': words('एक नाम, दो शहर', 'एक नाव, दोन शहरं', 'Two cities named Rampur'),
  'bus-seat': words('खिड़की की सीटें भर गईं', 'खिडकीच्या जागा भरल्या', 'No window seats left'),
  'bus-extra': words('अतिरिक्त खर्च', 'जादा खर्च', 'Optional extras'),
  'bus-moved': words('बसों का नया क्रम', 'बसचा बदललेला क्रम', 'A different bus order'),
};

export const insurancePrice = 49;
const cityHint = words('शहर के नीचे राज्य देखिए। हमें उत्तर प्रदेश जाना है।', 'शहराखाली राज्य बघा. आपल्याला उत्तर प्रदेशात जायचं आहे.', 'Check the state under the city. We need Uttar Pradesh.');
const city: ChooseStep = {
  kind: 'choose', id: 'city', field: 'city', title: busLessons['bus-name'],
  label: words('कहाँ जाना है', 'कुठे जायचं', 'Destination'),
  search: words('शहर या राज्य', 'शहर किंवा राज्य', 'City or state'),
  hint: cityHint, guidance: { welcome: [cityHint], stuck: [cityHint] },
  options: [
    { id: 'hp', label: words('रामपुर', 'रामपूर', 'Rampur'), detail: words('हिमाचल प्रदेश', 'हिमाचल प्रदेश', 'Himachal Pradesh') },
    { id: 'up', label: words('रामपुर', 'रामपूर', 'Rampur'), detail: words('उत्तर प्रदेश', 'उत्तर प्रदेश', 'Uttar Pradesh') },
  ],
};
const insuranceHint = words('बीमा ज़रूरी नहीं है। इसके लिए उनचास रुपये और लगेंगे।', 'विमा ऐच्छिक आहे. त्यासाठी एकोणपन्नास रुपये जास्त लागतील.', 'Insurance is optional. It adds forty-nine rupees to the fare.');
export const insuranceLabel = words('यात्रा बीमा', 'प्रवास विमा', 'Travel insurance');
const insurance: ChooseStep = {
  kind: 'choose', id: 'insurance', field: 'insurance', title: insuranceLabel,
  label: words('बीमा लेना है?', 'विमा घ्यायचा आहे का?', 'Add travel insurance?'),
  hint: insuranceHint, guidance: { welcome: [insuranceHint], stuck: [insuranceHint] },
  options: [
    { id: 'yes', label: words('बीमा लें', 'विमा घ्या', 'Include insurance'), detail: words('₹49 अतिरिक्त', '₹49 जास्त', '₹49 extra'), priceInr: insurancePrice },
    { id: 'no', label: words('बिना बीमा', 'विमा नको', 'No insurance'), detail: words('सिर्फ़ किराया', 'फक्त भाडं', 'Fare only'), priceInr: 0 },
  ],
};
export const noWindows = words('खिड़की की सीटें भर गई हैं। कोई भी खाली सीट चुनिए।', 'खिडकीच्या जागा भरल्या आहेत. कोणतीही मोकळी जागा निवडा.', 'All window seats are taken. Any free seat is fine.');

export function busLesson(recipe: Recipe, id: string): Variation | undefined {
  if (!Object.hasOwn(busLessons, id)) return;
  const initial = { date: 0 };
  if (id === 'bus-moved') return { id, initial, steps: recipe.steps.map(step =>
    step.kind === 'trip' ? { ...step, trips: [...step.trips].reverse() } : step) };
  if (id === 'bus-seat') return { id, initial, steps: recipe.steps.map(step => {
    if (step.kind !== 'seat') return step;
    const windows = Array.from({ length: step.rows }, (_, i) => [4 * i + 1, 4 * i + 4]).flat();
    return { ...step, taken: [...new Set([...step.taken, ...windows])], guidance: { ...step.guidance, welcome: [noWindows] } };
  }) };
  const destination = id === 'bus-name';
  const choice = destination ? city : insurance;
  const consequence = destination
    ? words('यह टिकट हिमाचल प्रदेश का होता। हमें उत्तर प्रदेश जाना है।', 'हे तिकीट हिमाचल प्रदेशचं झालं असतं. आपल्याला उत्तर प्रदेशात जायचं आहे.', 'This ticket would take you to Himachal Pradesh. We need Uttar Pradesh.')
    : words('बीमा रखने से उनचास रुपये ज़्यादा लगते।', 'विमा घेतल्यास एकोणपन्नास रुपये जास्त लागले असते.', 'Keeping insurance would cost forty-nine rupees extra.');
  const rule: Rule = {
    mistakeId: id, field: choice.field, whatIf: consequence,
    lines: { first: consequence, review: consequence, consequence, selfCorrected: destination
      ? words('अब उत्तर प्रदेश चुना है।', 'आता उत्तर प्रदेश निवडलात.', 'Uttar Pradesh is selected now.')
      : words('अब सिर्फ़ किराया लगेगा।', 'आता फक्त भाडं लागेल.', 'Now you’ll pay just the fare.') },
  };
  const detail = destination ? city.options[1].detail! : insurance.options[1].label;
  const goal = recipe.goal.short;
  const short = words(goal.hi + ' · ' + detail.hi, goal.mr + ' · ' + detail.mr, goal.en + ' · ' + detail.en);
  return {
    id, initial: destination ? initial : { ...initial, insurance: 'yes' },
    route: destination ? { ...recipe.route, destinationField: 'city' } : recipe.route,
    goal: { ...recipe.goal, short, wants: { ...recipe.goal.wants, [choice.field]: destination ? 'up' : 'no' } },
    rules: [...recipe.rules, rule],
    steps: destination ? [choice, ...recipe.steps] : recipe.steps.flatMap<Step>(step => step.kind === 'review' ? [choice, step] : [step]),
  };
}
