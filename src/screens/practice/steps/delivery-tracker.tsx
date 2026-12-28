import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAccent } from '@/components/accent';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import type { Attempt } from '@/recipe/attempt';
import { describe, formatInr } from '@/recipe/describe';
import { words as t } from '@/recipe/pay-home';
import { usePractice } from '@/screens/practice/provider';
import { totalInr, type Session } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

export function DeliveryTracker({ attempt, session }: { attempt: Attempt; session: Session }) {
  const { language: l, activity } = usePractice();
  const accent = useAccent();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState(0);
  const food = attempt.recipe.picture === 'food';
  const c = session.choices;
  const cash = c.method === 'cod';
  const stages = [
    food ? t('खाना बन रहा है', 'जेवण तयार होत आहे', 'Preparing food') : t('पैकिंग', 'पॅकिंग', 'Packing'),
    t('रास्ते में', 'वाटेत', 'On the way'),
    t('दरवाज़े पर', 'दारात', 'At the door'),
  ];
  const title = t('ऑर्डर ट्रैक करें', 'ऑर्डरचा मागोवा', 'Track order')[l];
  const address = attempt.recipe.steps.find(step => step.kind === 'choose' && step.field === 'delivery');
  const detail = address?.kind === 'choose' && address.options.find(o => o.id === c.delivery)?.detail?.[l];
  const item = food ? 'dish' : 'product';
  return <View style={styles.card}>
    <Press testID="track-order" label={title} accessibilityState={{ expanded: open }}
      style={styles.heading} onPress={() => { activity(); setOpen(!open); }}>
      <AppText variant="control" style={{ color: accent }}>{title}</AppText>
      <AppText variant="lead" aria-hidden>{open ? '−' : '+'}</AppText>
    </Press>
    {open && <>
      <AppText variant="small">{t('अभ्यास · कोई भी चरण देखें', 'सराव · कोणताही टप्पा पाहा', 'Practice · Preview any stage')[l]}</AppText>
      <View style={styles.row}>
        {stages.map((label, i) => <Press key={label.en} testID={'delivery-stage-' + i}
          label={label[l]} selected={stage === i} style={styles.stage}
          onPress={() => { activity(); setStage(i); }}>
          <View style={[styles.bar, { backgroundColor: i <= stage ? accent : colors.actionSoft }]} />
          <AppText variant="small" style={{ color: stage === i ? accent : colors.muted, textAlign: 'center' }}>
            {stage === i ? '● ' : ''}{label[l]}
          </AppText>
        </Press>)}
      </View>
      <View style={styles.detail} aria-live="polite">
        {stage === 0 ? <AppText variant="control">{c.quantity} × {describe(item, c[item], attempt, l)}</AppText>
          : stage === 1 ? <>
            <AppText variant="control">{describe('delivery', c.delivery, attempt, l)}</AppText>
            {!!detail && <AppText>{detail}</AppText>}
          </> : <>
            <AppText variant="lead">{t('डिलीवरी पर देना है', 'डिलिव्हरीवेळी द्यायचे', 'Due at delivery')[l]} · {formatInr(cash ? totalInr(session, attempt) : 0)}</AppText>
            <AppText>{(cash ? t('नकद · सामान और बिल मिला लें।', 'रोख · वस्तू आणि बिल तपासा.', 'Cash · Check the items against the bill.')
              : t('UPI से भुगतान हो गया। दोबारा न दें।', 'UPI ने पैसे दिले आहेत. पुन्हा देऊ नका.', 'Paid by UPI. Don’t pay again.'))[l]}</AppText>
          </>}
      </View>
    </>}
  </View>;
}
const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.actionSoft, borderRadius: radius.tile },
  heading: { minHeight: layout.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.md },
  stage: { flexGrow: 1, flexBasis: 82, minHeight: layout.touch, gap: spacing.xs },
  bar: { height: spacing.xs, borderRadius: radius.full },
  detail: { padding: spacing.md, backgroundColor: colors.page, borderRadius: radius.control, marginBottom: spacing.md },
});
