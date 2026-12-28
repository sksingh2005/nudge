import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
import { useLanguage } from '@/i18n/language';
import { recipes } from '@/recipe';
import { formatInr } from '@/recipe/describe';
import { meena, words } from '@/recipe/pay-home';
import { restorePayment, type Payment } from '@/session/payment';
import { layout, payTheme as c, radius, spacing } from '@/theme';

export function PaymentConversation() {
  const lang = useLanguage() ?? 'hi';
  const [latest, setLatest] = useState<Payment>();
  const [writing, setWriting] = useState(false);
  const [reply, setReply] = useState<number>();
  const replies = [words('धन्यवाद', 'धन्यवाद', 'Thank you'), words('मिल गए', 'मिळाले', 'Received')];
  useFocusEffect(useCallback(() => {
    let active = true;
    AsyncStorage.getItem('practice-payment-v1-upi-mobile').then(raw => {
      if (active) setLatest(raw ? restorePayment(recipes['upi-mobile'], raw)?.data.payment : undefined);
    }).catch(() => { if (active) setLatest(undefined); });
    return () => { active = false; };
  }, []));
  const sent = words('आपने भेजे', 'तुम्ही पाठवले', 'You paid')[lang];
  const received = words('आपको मिले', 'तुम्हाला मिळाले', 'Payment to you')[lang];
  const pay = latest && latest.phase !== 'settled'
    ? words('भुगतान देखें', 'पेमेंट पाहा', 'View payment')[lang]
    : words('भेजें', 'पाठवा', 'Pay')[lang];
  const message = words('नमूना संदेश', 'नमुना संदेश', 'Sample message')[lang];
  return (
    <Screen payment title={meena[lang] + ' · 11223 34455'}>
      <AppText style={styles.date}>{words('नमूना लेनदेन', 'नमुना व्यवहार', 'Sample history')[lang]}</AppText>
      <Bubble label={sent} amount={400} detail={words('23 जनवरी', '23 जानेवारी', '23 Jan')[lang]} />
      <Bubble incoming label={received} amount={30} detail={words('8 फ़रवरी', '8 फेब्रुवारी', '8 Feb')[lang]} />
      {latest?.phase === 'settled' && <Bubble label={sent} amount={latest.amount} detail={latest.reference} />}
      {reply !== undefined && <AppText style={[styles.bubble, styles.out]}>{replies[reply][lang]}</AppText>}
      <View style={styles.actions}>
        <PressLink href="/practice/upi-mobile" label={pay} style={styles.pay}>
          <AppText variant="control" style={styles.text}>{pay}</AppText>
        </PressLink>
        <Press label={message} accessibilityState={{ expanded: writing }} style={styles.message} onPress={() => setWriting(!writing)}>
          <AppText style={styles.text}>{message}…</AppText>
        </Press>
      </View>
      {writing && replies.map((item, i) => (
        <Press key={i} label={item[lang]} style={styles.message} onPress={() => { setReply(i); setWriting(false); }}>
          <AppText style={styles.text}>{item[lang]}</AppText>
        </Press>
      ))}
      <AppText style={styles.date}>{words('पैसे पाने के लिए पिन कभी नहीं लगता।', 'पैसे मिळवण्यासाठी पिन कधीच लागत नाही.', 'You never need a PIN to receive money.')[lang]}</AppText>
    </Screen>
  );
}

function Bubble({ label, amount, detail, incoming }: { label: string; amount: number; detail: string; incoming?: boolean }) {
  return <View style={[styles.bubble, !incoming && styles.out]}>
    <AppText variant="lead" style={styles.text}>{label}</AppText>
    <AppText variant="display" style={styles.text}>{formatInr(amount)}</AppText>
    <AppText style={{ color: c.success }}>✓ · {detail}</AppText>
  </View>;
}

const styles = StyleSheet.create({
  text: { color: c.text },
  date: { textAlign: 'center', color: c.muted, paddingVertical: spacing.md },
  bubble: { width: '76%', padding: spacing.lg, gap: spacing.sm, borderRadius: radius.sheet, backgroundColor: c.card },
  out: { alignSelf: 'flex-end', backgroundColor: c.selected, color: c.text },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  pay: { minHeight: layout.touch, justifyContent: 'center', backgroundColor: c.tile, paddingHorizontal: spacing.xl, borderRadius: radius.full },
  message: { flexGrow: 1, minHeight: layout.touch, justifyContent: 'center', backgroundColor: c.bar, paddingHorizontal: spacing.lg, borderRadius: radius.full },
});
