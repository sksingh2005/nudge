import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { meena, words } from '@/recipe/pay-home';
import { payee } from '@/recipe/describe';
import type { RecipientStep } from '@/recipe/types';
import { Keypad } from '@/screens/practice/keypad';
import { intervene } from '@/session/memory';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { ShopRow } from '@/screens/practice/shop-row';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { payTheme, colors, layout, radius, spacing, type } from '@/theme';

const slips = {
  mobile: { correct: '1122334455', other: '1122334456' },
  address: { correct: 'meena@seekho', other: 'meena@seekha' },
  bank: { correct: '112233445566', other: '112233445567' },
};
const branch = 'SKHO0000042';

function group(value: string, size: number) {
  return value.match(new RegExp('.{1,' + size + '}', 'g'))?.join(' ') ?? '';
}

/** Only the two invented outcomes cross the screen boundary. Never echo the entry in a caption. */
export function RecipientScreen({ step }: { step: RecipientStep }) {
  const t = useStrings();
  const practice = usePractice();
  const { attempt, session, language, dispatch, activity, caption } = practice;
  const { goOn } = usePracticeNav();
  const { method, field } = step;
  const slip = slips[method];
  const mobile = method === 'mobile';
  const bank = method === 'bank';
  const short = useWindowDimensions().height < 700;
  const prefilled = attempt.initial[field] === 'other';
  const [entry, setEntry] = useState(prefilled ? slip.other : '');
  const [code, setCode] = useState(prefilled && bank ? branch : '');
  const branchInput = useRef<ComponentRef<typeof TextInput>>(null);
  const title = step.title[language];
  const complete = bank
    ? entry.length === slip.correct.length && code.length === branch.length
    : mobile
      ? entry.length === slip.correct.length
      : /^[^@\s]+@[^@\s]+$/.test(entry);
  const format = (value: string) => (method === 'address' ? value : group(value, bank ? 4 : 5));

  function verify() {
    Keyboard.dismiss();
    const matches = entry.toLowerCase() === slip.correct && (!bank || code === branch);
    dispatch({ type: 'choose', field, value: matches ? 'meena' : 'other' });
    if (!matches && intervene(practice)) dispatch({ type: 'explain' });
  }

  if (session.choices[field]) {
    const mismatch = session.choices[field] === 'other' && intervene(practice);
    return (
      <StepScreen
        id={step.id}
        title={t.checkName}
        footer={
          <Pointed at="done">
            <Button secondary={mismatch} label={t.goOn} onPress={() => goOn(step.id)} />
          </Pointed>
        }>
        <View style={styles.card}>
          <View style={styles.row}>
            <AppText variant="small">{words('जिसे भेजना है','ज्यांना पाठवायचे','Intended recipient')[language]}</AppText>
            <AppText variant="control">{meena[language]}</AppText>
          </View>
          <View style={styles.bankRule}/>
          <AppText variant="small">{words('बैंक से मिला नाम','बँकेकडून मिळालेले नाव','Name returned by the bank')[language]}</AppText>
          <Pointed at="name">
            <ShopRow name={payee(attempt, session.choices, language)} detail={t.bankName} />
          </Pointed>
          {(entry === slip.correct || entry === slip.other) && <View style={styles.row}>
            <AppText variant="small">{title}</AppText>
            <AppText variant="control">{format(entry)}</AppText>
          </View>}
          {bank && code===branch && <View style={styles.row}><AppText variant="small">IFSC</AppText><AppText variant="control">{branch}</AppText></View>}
          <Highlight on={caption?.highlight?.field === field}>
            <Button secondary={!mismatch} label={t.change} onPress={() => dispatch({ type: 'editRecipient' })} />
          </Highlight>
        </View>
        <AppText style={styles.center}>{t.neverDetails}</AppText>
      </StepScreen>
    );
  }

  return (
    <StepScreen
      id={step.id}
      title={title}
      footer={
        mobile ? (
          <Keypad
            tight={short}
            canFinish={complete}
            onDone={verify}
            onDigit={(digit) => {
              activity();
              setEntry((now) => (now + digit).slice(0, slip.correct.length));
            }}
            onErase={() => {
              activity();
              setEntry((now) => now.slice(0, -1));
            }}
          />
        ) : (
          <Pointed at="done">
            <Button label={t.verifyName} secondary={!complete} disabled={!complete} onPress={verify} />
          </Pointed>
        )
      }>
      <View style={styles.form}>
        <Pointed at="slip" style={styles.slip}>
          <View style={styles.row}>
            <AppText>{t.slip}</AppText>
            <AppText variant="lead" style={styles.number}>
              {format(slip.correct)}
            </AppText>
          </View>
          {bank && (
            <View style={styles.row}>
              <AppText>IFSC</AppText>
              <AppText variant="control">{branch}</AppText>
            </View>
          )}
        </Pointed>
        {mobile ? (
          <AppText variant="title" style={styles.mobile}>
            {format(entry.padEnd(10, '·'))}
          </AppText>
        ) : (
          <>
            <Pointed at="entry" corner={radius.control}>
              <TextInput
                style={styles.input}
                accessibilityLabel={bank ? t.accountNo : title}
                placeholder={bank ? t.accountNo : title}
                placeholderTextColor={payTheme.muted}
                autoComplete="off"
                autoCorrect={false}
                autoCapitalize="none"
                importantForAutofill="no"
                spellCheck={false}
                keyboardType={bank ? 'number-pad' : 'email-address'}
                maxLength={bank ? 14 : 48}
                value={format(entry)}
                onChangeText={(text) => {
                  activity();
                  if (!bank) return setEntry(text.trim());
                  const digits = text.replace(/\D/g, '').slice(0, slip.correct.length);
                  setEntry(digits);
                  if (digits.length === slip.correct.length && digits.length > entry.length)
                    branchInput.current?.focus();
                }}
                // The phone's keyboard may cover the button below, so its own tick does the same.
                submitBehavior={bank && !complete ? 'submit' : 'blurAndSubmit'}
                onSubmitEditing={() => (complete ? verify() : bank && branchInput.current?.focus())}
              />
            </Pointed>
            {bank && (
              <Pointed at="code" corner={radius.control}>
                <TextInput
                  ref={branchInput}
                  onSubmitEditing={() => complete && verify()}
                  style={styles.input}
                  accessibilityLabel="IFSC"
                  placeholder="IFSC"
                  autoComplete="off"
                  importantForAutofill="no"
                  autoCorrect={false}
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholderTextColor={payTheme.muted}
                  maxLength={branch.length}
                  value={code}
                  onChangeText={(text) => {
                    activity();
                    setCode(text.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                  }}
                />
              </Pointed>
            )}
          </>
        )}
        <AppText variant="small" style={styles.center}>
          {t.neverDetails}
        </AppText>
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.sm },
  card: { padding: spacing.lg, gap: spacing.lg, backgroundColor: payTheme.bar, borderRadius: radius.card },
  slip: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.xs,
  },
  bankRule: { height:StyleSheet.hairlineWidth, backgroundColor:colors.line },
  number: { fontVariant: ['tabular-nums'] },
  mobile: {
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
    backgroundColor: payTheme.bar,
    borderRadius: radius.control,
  },
  center: { textAlign: 'center' },
  input: {
    ...type.lead, color: payTheme.text,
    minHeight: layout.touch,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: payTheme.muted,
    backgroundColor: payTheme.bar,
    borderRadius: radius.control,
  },
});
