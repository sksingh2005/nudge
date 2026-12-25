import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ChoiceRow } from '@/components/choice-row';
import { Screen } from '@/components/screen';
import { colors, spacing } from '@/theme';

export function Home() {
  return (
    <Screen title="Nudge">
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" accessibilityRole="header" aria-level={2}>
          आज क्या practice करें?
        </AppText>
        <AppText style={{ color: colors.muted }}>यहाँ असली पैसे नहीं लगते। आराम से सीखिए।</AppText>
      </View>

      <View style={{ gap: spacing.md }}>
        <ChoiceRow
          href="/ticket"
          icon={{ ios: 'ticket', android: 'confirmation_number', web: 'confirmation_number' }}
          title="Ticket book करना"
          detail="Bus या train"
        />
        <ChoiceRow
          href="/practice/upi"
          icon={{ ios: 'indianrupeesign.circle', android: 'currency_rupee', web: 'currency_rupee' }}
          title="UPI से पैसे भेजना"
          detail="दुकान पर payment करना"
        />
        <ChoiceRow
          href="/practice/food"
          icon={{ ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }}
          title="खाना order करना"
          detail="घर पर खाना मँगवाना"
        />
      </View>

      <ChoiceRow
        href="/practice/new"
        icon={{ ios: 'mic.fill', android: 'mic', web: 'mic' }}
        title="कुछ और सीखना है?"
        detail="बोलकर बताइए"
        tone="companion"
      />
    </Screen>
  );
}
