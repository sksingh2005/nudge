import { useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccentContext } from '@/components/accent';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { findRecipe } from '@/recipe';
import { NotReady } from '@/screens/not-ready';
import { PracticeBar } from '@/screens/practice/practice-bar';
import { PracticeStrip } from '@/screens/practice/practice-strip';
import { PracticeProvider } from '@/screens/practice/provider';
import { colors, layout } from '@/theme';

const noChanges = () => () => {};

/**
 * The practice bar and the companion stay in place while the practice app's
 * own screens move between them.
 */
export function PracticeLayout() {
  const { recipeId } = useLocalSearchParams<{ recipeId: string }>();
  const reducedMotion = useReducedMotion();
  // The server may be on another day than the learner, so the web waits for the device's date.
  const onDevice = useSyncExternalStore(noChanges, () => true, () => false);
  const recipe = findRecipe(recipeId);
  const typing = useKeyboardOpen();

  if (!recipe) return <NotReady />;
  if (!onDevice) return <View style={styles.page} />;

  return (
    <PracticeProvider recipe={recipe}>
      <AccentContext value={recipe.picture === 'upi' ? colors.pay : colors.action}>
      <View style={styles.page}>
        <PracticeBar />
        <View id="practice-screens" style={styles.screens}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.card },
              animation: reducedMotion ? 'fade' : 'ios_from_right',
            }}
          />
        </View>
        {/* While she types, the slip needs the room more than the strip does. */}
        {!typing && <PracticeStrip />}
      </View>
      </AccentContext>
    </PracticeProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.card },
  screens: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    overflow: 'hidden',
  },
});
