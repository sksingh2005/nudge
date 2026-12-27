import { useFocusEffect } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { replyClip } from '@/audio/spoken';
import { sourceOf } from '@/audio/use-voice';
import { speak, stopSpeaking } from '@/audio/voice';
import { replies } from '@/companion/replies';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { formatInr, payee } from '@/recipe/describe';
import { payName, words } from '@/recipe/pay-home';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { canRetry, type Payment } from '@/session/payment';
import { colors, radius, spacing } from '@/theme';

const titles = {
  processing: words('पेमेंट जारी है', 'पेमेंट सुरू आहे', 'Processing'),
  pending: words('बैंक का जवाब बाकी है', 'बँकेचं उत्तर बाकी आहे', 'Payment pending'),
  failed: words('पेमेंट नहीं हुआ', 'पेमेंट झालं नाही', 'Failed · No debit'),
  debited: words('पैसे वापस आने बाकी हैं', 'पैसे परत यायचे आहेत', 'Refund pending'),
  reversed: words('पैसे वापस आ गए', 'पैसे परत आले', 'Refund received'),
  matching: words('पेमेंट सफल · पुष्टि बाकी', 'पेमेंट यशस्वी · पुष्टी बाकी', 'Paid · Awaiting confirmation'),
  settled: words('पेमेंट सफल', 'पेमेंट यशस्वी', 'Payment successful'),
};

export function PaymentSummary({ payment, history = false }: { payment: Payment; history?: boolean }) {
  const { language, checkout, attempt, session } = usePractice();
  const t = useStrings();
  return (
    <View style={{ gap: spacing.sm, backgroundColor: colors.card, padding: spacing.lg, borderRadius: radius.card }}>
      <AppText variant="small">{words('अभ्यास · पिछला लेनदेन', 'सराव · शेवटचा व्यवहार', 'Practice · Latest transaction')[language]}</AppText>
      <AppText variant="lead" accessibilityLiveRegion="polite">{titles[payment.phase][language]}</AppText>
      <AppText variant="display">{formatInr(payment.amount)}</AppText>
      <AppText variant="control">{history ? payment.recipient : payee(attempt, session.choices, language)}</AppText>
      <AppText variant="small">{t.practiceBank} •• {payment.bank}</AppText>
      <AppText variant="small">{new Date(payment.created).toLocaleString(language + '-IN')} · {payment.reference}</AppText>
      {!checkout.saved && <AppText>{words('यह फ़ोन रसीद सहेज नहीं पाया।', 'पावती जतन झाली नाही.', 'This device couldn’t save the receipt.')[language]}</AppText>}
    </View>
  );
}

export function PaymentStatus({ payment, id }: { payment: Payment; id: string }) {
  const { checkout, language, stopped, setPaying, active } = usePractice();
  const { goOn } = usePracticeNav();
  const { phase } = payment;
  const [help, setHelp] = useState(false);
  const { check } = checkout;
  useEffect(() => {
    if (phase !== 'processing') return;
    const timer = setTimeout(() => check(payment), 6000);
    return () => clearTimeout(timer);
  }, [phase, payment, check]);
  useFocusEffect(useCallback(() => {
    if (stopped || !active) return;
    const source = sourceOf({ clip: replyClip(phase) }, language);
    const timer = setTimeout(() => { if (source) speak(source); }, phase === 'processing' ? 650 : 100);
    return () => { clearTimeout(timer); stopSpeaking(); };
  }, [phase, language, stopped, active]));

  const retry = canRetry(phase);
  const label = retry ? words('फिर कोशिश करें', 'पुन्हा प्रयत्न करा', 'Try again')
    : phase === 'settled' ? words('आगे चलें', 'पुढे चला', 'Continue')
    : words('स्टेटस देखें', 'स्थिती पाहा', 'Check status');
  function proceed() {
    if (!retry && phase !== 'settled') return check(payment);
    if (!checkout.finish(payment)) return;
    if (retry) setPaying(false);
    else goOn(id);
  }

  return (
    <StepScreen id={id} title={payName[language]} canGoBack={false}
      footer={phase === 'processing' ? <ActivityIndicator size="large" color={colors.pay} /> :
        <Button label={label[language]} onPress={proceed} />}>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <PaymentSummary payment={payment} />
      <AppText>{replies[phase][language]}</AppText>
      {['pending', 'debited', 'matching'].includes(phase) && (help ?
        <AppText>{words('इस लेनदेन का नंबर संभालकर रखें। इसी पेमेंट पर मदद माँगें। पिन कभी न बताएं।',
          'हा व्यवहार क्रमांक ठेवा. याच व्यवहारासाठी मदत घ्या. पिन सांगू नका.',
          'Keep this reference. Ask for help on this transaction inside the payment app. Keep your PIN private.')[language]}</AppText>
        : <Button label={words('मदद', 'मदत', 'Help')[language]} onPress={() => setHelp(true)} />)}
    </StepScreen>
  );
}
