import { View } from 'react-native';

import { ChoiceRow } from '@/components/choice-row';
import { Screen } from '@/components/screen';
import { spacing } from '@/theme';

export function Ticket() {
  return (
    <Screen title="Ticket book करना" back>
      <View style={{ gap: spacing.md }}>
        <ChoiceRow
          href="/practice/bus"
          icon={{ ios: 'bus', android: 'directions_bus', web: 'directions_bus' }}
          title="Bus"
          detail="Bus का ticket book करना"
        />
        <ChoiceRow
          href="/practice/train"
          icon={{ ios: 'tram', android: 'train', web: 'train' }}
          title="Train"
          detail="Train का ticket book करना"
        />
      </View>
    </Screen>
  );
}
