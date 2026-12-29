import { savePace, useMemory } from '@/companion/memory';
import { journey } from '@/i18n/journey';
import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { serviceList } from '@/components/service-list';
import { names, type Name } from '@/companion/address';
import { tapHaptic } from '@/haptics';
import { useLanguage, useStrings } from '@/i18n/language';
import { setName, useSavedName } from '@/learner';
import { colors, layout } from '@/theme';

/** What the companion should call the learner. */
export function NameList() {
  const t = useStrings();
  const language = useLanguage() ?? 'hi';
  const saved = useSavedName();
  const memory = useMemory();
  const choices: [Name | 'none', string][] = [
    ...(Object.keys(names) as Name[]).map((name): [Name, string] => [name, names[name][language]]),
    ['none', t.noName],
  ];
  return (
    <View style={serviceList.group}>
      {memory && <Press label={journey.slow[language]} accessibilityRole="checkbox"
        aria-checked={Boolean(memory.slow)} onPress={() => savePace(!memory.slow)}
        style={[serviceList.row, memory.slow && serviceList.selected]}>
        <AppText variant="lead" style={serviceList.words}>{journey.slow[language]}</AppText>
        <AppText variant="title" style={{ color: colors.action }}>{memory.slow ? '☑' : '☐'}</AppText>
      </Press>}
      {choices.map(([name, label]) => (
        <Press
          key={name}
          label={label}
          selected={name === saved}
          onPress={() => {
            tapHaptic();
            setName(name);
          }}
          style={[serviceList.row, name === saved && serviceList.selected]}>
          <AppText variant="lead" style={serviceList.words}>{label}</AppText>
          {name === saved && (
            <SymbolView
              aria-hidden
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={layout.icon}
              tintColor={colors.action}
            />
          )}
        </Press>
      ))}
    </View>
  );
}
