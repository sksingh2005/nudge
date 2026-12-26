import { useWindowDimensions } from 'react-native';

import { useStrings } from '@/i18n/language';
import { people } from '@/recipe/pay-home';
import type { PayHomeStep, PayOption } from '@/recipe/types';
import { PayHomeView, PaySearch, PayTabs, type PayTap } from '@/screens/practice/pay-home-view';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';

export function PayHomeScreen({ step }: { step: PayHomeStep }) {
  const t = useStrings();
  const { language, dispatch } = usePractice();
  const { goOn } = usePracticeNav();
  // On a short phone the buttons need the room more than the picture does.
  const short = useWindowDimensions().height < 700;
  const tap: PayTap = (spot) => ({
    onPress: () => (spot === step.target ? goOn(step.id) : dispatch({ type: 'say', about: spot })),
  });
  const labels = Object.fromEntries(
    (Object.keys(step.tiles) as PayOption[]).map((id) => [id, step.tiles[id][language]]),
  ) as Record<PayOption, string>;
  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      header={<PaySearch tap={tap} />}
      tabs={<PayTabs tap={tap} scan={labels.scan} />}>
      <PayHomeView
        tap={tap}
        labels={labels}
        banner={short ? undefined : { title: t.payBanner, detail: t.payBannerDetail }}
        people={people.map((name) => ({ name: name[language], tap: tap('people') }))}
      />
    </StepScreen>
  );
}
