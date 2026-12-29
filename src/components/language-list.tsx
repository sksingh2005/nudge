import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { serviceList } from '@/components/service-list';
import { tapHaptic } from '@/haptics';
import { setLanguage, useLanguage } from '@/i18n/language';
import { languages, type Language } from '@/i18n/strings';
import { colors, layout } from '@/theme';

/** The list of languages. It shows on first launch and on the language screen. */
export function LanguageList({ onChoose }: { onChoose?: () => void }) {
  const chosen = useLanguage();

  function choose(code: Language) {
    tapHaptic();
    setLanguage(code);
    onChoose?.();
  }

  return (
    <View style={serviceList.group}>
      {languages.map(({ code, name, invite }) => (
        <Press
          key={code}
          testID={`language-${code}`}
          label={name}
          selected={code === chosen}
          accessibilityState={{ selected: code === chosen }}
          accessibilityLanguage={code + '-IN'}
          onPress={() => choose(code)}
          style={[serviceList.row, code === chosen && serviceList.selected]}>
          <View style={serviceList.words}>
            <AppText variant="lead">{name}</AppText>
            <AppText variant="small">{invite}</AppText>
          </View>
          {code === chosen ? (
            <SymbolView
              aria-hidden
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={layout.icon}
              tintColor={colors.action}
            />
          ) : (
            <SymbolView
              aria-hidden
              name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
              size={layout.icon}
              tintColor={colors.action}
            />
          )}
        </Press>
      ))}
    </View>
  );
}
