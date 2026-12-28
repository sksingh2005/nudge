import AsyncStorage from '@react-native-async-storage/async-storage';
import { SymbolView } from 'expo-symbols';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { firstLetter } from '@/screens/practice/shop-row';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
import { useLanguage } from '@/i18n/language';
import { recipes } from '@/recipe';
import { formatInr } from '@/recipe/describe';
import { meena, words } from '@/recipe/pay-home';
import { restorePayment, showViewPayment, type RecordData } from '@/session/payment';
import { layout, payTheme as c, radius, spacing } from '@/theme';

export function PaymentConversation() {
  const lang = useLanguage() ?? 'hi';
  const [record, setRecord] = useState<RecordData>();
  const latest = record?.payment;
  const { fontScale } = useWindowDimensions();
  useFocusEffect(useCallback(() => {
    let active = true;
    AsyncStorage.getItem('practice-payment-v1-upi-mobile').then(raw => {
      if (active) setRecord(raw ? restorePayment(recipes['upi-mobile'], raw)?.data : undefined);
    }).catch(() => { if (active) setRecord(undefined); });
    return () => { active = false; };
  }, []));
  const sent = words('मीना को भेजे', 'मीनाला पाठवले', 'Payment to Meena')[lang];
  const received = words('आपको मिले', 'तुम्हाला मिळाले', 'Payment to you')[lang];
  const pay = showViewPayment(record)
    ? words('भुगतान देखें', 'पेमेंट पाहा', 'View payment')[lang]
    : words('भेजें', 'पाठवा', 'Pay')[lang];
  const identity = (
    <View style={styles.person}>
      <View style={styles.avatar}><AppText variant="lead" style={styles.white}>{firstLetter(meena[lang])}</AppText></View>
      <View style={{ flexShrink: 1 }}>
        <AppText variant="control" maxFontSizeMultiplier={1.15}>{meena[lang]}</AppText>
        <AppText variant="small" maxFontSizeMultiplier={1.15}>meena@seekho</AppText>
      </View>
    </View>
  );
  return (
    <Screen payment title={meena[lang]} identity={identity}>
      <AppText style={styles.date}>{words('नमूना लेनदेन', 'नमुना व्यवहार', 'Sample history')[lang]}</AppText>
      <Bubble label={sent} amount={400} detail={words('23 जनवरी', '23 जानेवारी', '23 Jan')[lang]} />
      <Bubble incoming label={received} amount={30} detail={words('8 फ़रवरी', '8 फेब्रुवारी', '8 Feb')[lang]} />
      {latest?.phase === 'settled' && <>
        <AppText style={styles.date}>{new Date(latest.created).toLocaleString(lang + '-IN')}</AppText>
        <Bubble label={sent} amount={latest.amount} detail={new Date(latest.created).toLocaleTimeString(lang + '-IN', { hour: 'numeric', minute: '2-digit' })} />
      </>}
      <View style={[styles.actions, fontScale > 1.5 && { alignItems: 'stretch' }]}>
        <PressLink href="/practice/upi-mobile" label={pay} style={styles.pay}>
          <AppText variant="control" style={styles.white}>{pay}</AppText>
        </PressLink>
      </View>
      <AppText style={styles.date}>{words('पैसे पाने के लिए पिन कभी नहीं लगता।', 'पैसे मिळवण्यासाठी पिन कधीच लागत नाही.', 'You never need a PIN to receive money.')[lang]}</AppText>
    </Screen>
  );
}

function Bubble({ label, amount, detail, incoming }: { label: string; amount: number; detail: string; incoming?: boolean }) {
  const lang = useLanguage() ?? 'hi';
  const [expanded, setExpanded] = useState(false);
  const { fontScale } = useWindowDimensions();
  const status = words('भुगतान हुआ', 'पेमेंट झालं', 'Paid')[lang];
  return (
    <View style={[styles.bubble, !incoming && styles.out, fontScale > 1.3 && {width: '100%'}]}>
      <Press label={label + ' ' + formatInr(amount) + ', ' + status + ' ' + detail}
        accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)} style={styles.body}>
        <AppText variant="lead" style={styles.text}>{label}</AppText>
        <AppText variant="display" style={styles.text}>{formatInr(amount)}</AppText>
        <View style={styles.person}>
          <SymbolView
            name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
            size={16}
            tintColor={c.success}
          />
          <AppText variant="small" style={{ flex: 1 }}>{status} · {detail}</AppText>
          <AppText>{expanded ? '⌄' : '›'}</AppText>
        </View>
        {expanded && <AppText variant="small">{incoming
          ? words('मीना से मिले', 'मीनाकडून मिळाले', 'Received from Meena')[lang]
          : words('मीना को भेजे', 'मीनाला पाठवले', 'Sent to Meena')[lang]} · meena@seekho</AppText>}
      </Press>
    </View>
  );
}

const styles = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: { width: 40, height: 40, backgroundColor: c.faces[0], borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  text: { color: c.text },
  white: { color: c.page, textAlign: 'center' },
  date: { textAlign: 'center', color: c.muted, paddingVertical: spacing.md },
  bubble: { width: '70%', borderRadius: radius.sheet, backgroundColor: c.card, boxShadow: '0 3px 5px rgba(0,0,0,0.20)' },
  body: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.sheet },
  out: { alignSelf: 'flex-end' },
  actions: { alignItems: 'flex-end', marginTop: spacing.lg },
  pay: { minHeight: layout.touch, justifyContent: 'center', backgroundColor: c.action, paddingHorizontal: spacing.xl, borderRadius: radius.full },
});
