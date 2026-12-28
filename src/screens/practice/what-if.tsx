import { FoodSummary } from './steps/food';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { mapNotice } from '@/recipe/maps';
import { stepFor } from '@/recipe/attempt';
import { describe, fill, formatInr } from '@/recipe/describe';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { ReceiptCard } from '@/screens/practice/receipt-card';
import { StepScreen } from '@/screens/practice/step-screen';
import { ShopOrderSummary } from '@/screens/practice/steps/shopping';
import { TicketCard } from '@/screens/practice/ticket-card';
import { canOpen, findMistakes, totalInr } from '@/session/session';
import { colors, spacing } from '@/theme';

/** Shows what the mistake would have led to. The indigo says that it did not happen. */
export function WhatIf() {
  const t = useStrings();
  const { attempt, session, language } = usePractice();
  const { rewindTo } = usePracticeNav();
  // The result is settled when the screen opens, so it does not change while it slides away.
  const [ended] = useState(session);
  const [rule] = findMistakes(ended, attempt);
  const { steps, picture } = attempt.recipe;
  const checkoutReady = picture === 'maps' ? true : picture === 'cab' ? canOpen('method', ended, attempt) : picture === 'food' ? canOpen('review', ended, attempt) : picture === 'shopping'
    ? !!ended.choices.method && canOpen('method', ended, attempt)
    : canOpen(steps[steps.length - 1].id, ended, attempt);
  if (!rule || !checkoutReady) {
    return <Redirect href={`/practice/${attempt.recipe.id}`} />;
  }

  const { field, mistakeId, whatIf } = rule;
  return (
    <StepScreen
      id="what-if"
      title={t.whatIfTitle}
      canGoBack={false}
      whatIf
      footer={
        <Button testID="practice-rewind" label={t.goBack} onPress={() => rewindTo(stepFor(field, attempt).id, mistakeId)} />
      }>
        <AppText variant="lead" style={styles.words}>
          {fill(whatIf, language, {
            chosen: describe(field, ended.choices[field], attempt, language),
            wanted: describe(field, attempt.wants[field], attempt, language),
            total: formatInr(totalInr(ended, attempt)),
          })}
        </AppText>
        {picture === 'maps' ? null : picture === 'food' ? <FoodSummary session={ended} /> : picture === 'shopping' ? (
          <ShopOrderSummary order={{ attempt, session: ended }} />
        ) : steps.some(({ kind }) => kind === 'ticket') ? (
          <TicketCard session={ended} attempt={attempt} behind={colors.whatIf} />
        ) : (
          <ReceiptCard session={ended} attempt={attempt} />
        )}
        <View style={styles.reassurance}>
          <AppText variant="lead" style={styles.words}>{picture === 'maps' ? mapNotice[language] : t.notReal}</AppText>
        </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  words: { color: colors.onWhatIf },
  reassurance: { paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.whatIfSoft },
});
