import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { useStrings } from '@/i18n/language';
import { railStrings } from '@/i18n/strings';
import type { Attempt } from '@/recipe/attempt';
import { describe, describeRoute, formatInr } from '@/recipe/describe';
import { selectedRail, waitlistPosition } from '@/recipe/rail';
import { usePractice } from '@/screens/practice/provider';
import { totalInr, type Session } from '@/session/session';
import { colors, radius, spacing } from '@/theme';

/** The ticket that these choices lead to, right or wrong. */
export function TicketCard({
  session,
  attempt,
  behind = colors.card,
}: {
  session: Session;
  attempt: Attempt;
  /** The colour under the card, which shows through its notches. */
  behind?: string;
}) {
  const t = useStrings();
  const { language } = usePractice();
  const { steps } = attempt.recipe;
  const route = describeRoute(attempt, session.choices, language);
  const rail = railStrings[language];
  const booking = selectedRail(attempt, session.choices);
  const waitlist = waitlistPosition(attempt, booking?.travelClass.id);
  const passenger = steps.find(step => step.kind === 'choose' && step.field !== attempt.recipe.route.destinationField);
  return (
    <View style={[styles.card, behind === colors.whatIf && styles.counterfactual]}>
      <View style={styles.top}>
        <AppText variant="title">
          {route.from} → {route.to}
        </AppText>
        {route.fromCode && <AppText variant="small">{route.fromCode} → {route.toCode}</AppText>}
      </View>
      <View style={styles.body}>
        {steps.map((step) => {
          if (!('field' in step)) return null;
          const value = describe(step.field, session.choices[step.field], attempt, language);
          if (step.kind === 'date') return <Row key={step.id} label={t.date} value={value} strong />;
          if (step.kind === 'seat') return <Row key={step.id} label={t.seat} value={value} />;
          if (step.kind !== 'trip') return null;
          const trip = step.trips.find(({ id }) => id === session.choices[step.field]);
          return (
            <View key={step.id} style={styles.rows}>
              <Row label={t.time} value={`${trip?.departs} – ${trip?.arrives}`} />
              <Row label={t.bus} value={value} />
            </View>
          );
        })}
        {booking && (
          <View style={styles.rows}>
            <Row label={t.train} value={`${booking.train.name[language]} · ${booking.train.number} · ${booking.travelClass.code}`} />
            <Row label={t.time} value={`${booking.train.departs} – ${booking.train.arrives}`} />
            {passenger?.kind === 'choose' && <Row label={rail.passenger} value={describe(passenger.field, session.choices[passenger.field], attempt, language)} />}
            <Row label={rail.bookingStatus} value={waitlist === undefined ? rail.confirmed : `WL ${waitlist} · ${rail.waitlisted}`} strong />
            {waitlist === undefined && <Row label={rail.coach} value={`${booking.travelClass.coach} · ${rail.berth} ${booking.travelClass.berth}`} />}
            <Row label={rail.reference} value={`MR-SIM-${booking.train.number}`} />
          </View>
        )}
        <Row label={t.total} value={formatInr(totalInr(session, attempt))} />
      </View>
      <View style={styles.tear}>
        <View style={[styles.notch, styles.left, { backgroundColor: behind }]} />
        <View style={styles.dashes} />
        <View style={[styles.notch, styles.right, { backgroundColor: behind }]} />
      </View>
      <AppText variant="small" style={styles.stub}>
        {booking ? rail.inventedTicket : t.practiceTicket}
      </AppText>
    </View>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <AppText style={styles.label}>{label}</AppText>
      <AppText variant={strong ? 'lead' : 'control'} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.page,
    overflow: 'hidden',
  },
  counterfactual: { backgroundColor: colors.whatIfSoft },
  top: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  body: { gap: spacing.sm, padding: spacing.lg, paddingBottom: spacing.sm },
  rows: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.lg },
  label: { color: colors.muted },
  value: { flexShrink: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
  tear: { height: 20, justifyContent: 'center' },
  dashes: { marginHorizontal: spacing.lg, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.line },
  notch: { position: 'absolute', width: 20, height: 20, borderRadius: 10 },
  left: { left: -10 },
  right: { right: -10 },
  stub: { padding: spacing.lg, paddingTop: spacing.xs },
});
