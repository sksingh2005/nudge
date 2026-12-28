import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { safetyTitle } from '@/companion/safety';
import { AppText } from '@/components/app-text';
import { serviceList } from '@/components/service-list';
import { TaskRow } from '@/components/task-row';
import { strings, type Language } from '@/i18n/strings';
import { doctorTitle, gasTitle } from '@/recipe/bookings';
import { mapDetail, mapName } from '@/recipe/maps';
import { cabTitle } from '@/recipe/cab';
import { words } from '@/recipe/pay-home';
import { shop } from '@/recipe/shopping';
import { colors, spacing } from '@/theme';
import { ProgressSettings, SavedCab } from './return-visit';

type Activity = Pick<ComponentProps<typeof TaskRow>, 'href' | 'picture' | 'title'>;

export function Activities({ language, all }: { language: Language; all: boolean }) {
  const t = strings[language];
  const money: Activity = { href: '/upi', picture: 'upi',
    title: words('फ़ोन से पैसे भेजें', 'फोनवरून पैसे पाठवा', 'Send money by phone')[language] };
  const safety: Activity = { href: '/safety', picture: 'safety', title: safetyTitle[language] };
  if (!all) return (
    <View style={serviceList.group}>
      <TaskRow href="/ticket" picture="ticket" title={words('बस या ट्रेन का टिकट लें', 'बस किंवा ट्रेनचे तिकीट काढा', 'Book a bus or train ticket')[language]} />
      <TaskRow {...money} />
      <TaskRow {...safety} />
    </View>
  );

  const groups: { title: string; rows: Activity[]; savedCab?: boolean }[] = [
    { title: words('सफ़र', 'प्रवास', 'Travel')[language], savedCab: true, rows: [
      { href: '/practice/bus', picture: 'bus', title: t.busTicket },
      { href: '/practice/train', picture: 'train', title: t.trainTicket },
      { href: '/practice/maps', picture: 'maps', title: mapName[language] + ' · ' + mapDetail[language] },
      { href: '/practice/cab', picture: 'cab', title: cabTitle[language] },
    ] },
    { title: words('पैसे और बिल', 'पैसे आणि बिलं', 'Money and bills')[language], rows: [
      { ...money, title: words('पैसे भेजें या बैलेंस देखें', 'पैसे पाठवा किंवा शिल्लक पाहा', 'Send money or check your balance')[language] },
      { href: '/practice/recharge', picture: 'upi', title: words('मोबाइल रिचार्ज करें', 'मोबाइल रिचार्ज करा', 'Recharge a mobile phone')[language] },
      { href: '/practice/electricity', picture: 'upi', title: words('बिजली का बिल भरें', 'वीज बिल भरा', 'Pay an electricity bill')[language] },
    ] },
    { title: words('सुरक्षा', 'सुरक्षा', 'Safety')[language], rows: [safety] },
    { title: words('खरीदारी और खाना', 'खरेदी आणि जेवण', 'Shopping and food')[language], rows: [
      { href: '/practice/shopping', picture: 'shopping', title: shop.lesson[language] },
      { href: '/practice/food', picture: 'food', title: t.food },
      { href: '/practice/food-upi', picture: 'food', title: words('खाना मँगाएँ और फ़ोन से पैसे दें', 'जेवण मागवा आणि फोनवरून पैसे द्या', 'Order food and pay by phone')[language] },
    ] },
    { title: words('रोज़ के काम', 'रोजची कामं', 'Everyday needs')[language], rows: [
      { href: '/practice/doctor', picture: 'doctor', title: doctorTitle[language] },
      { href: '/practice/gas', picture: 'gas', title: gasTitle[language] },
    ] },
  ];
  return (
    <View style={styles.catalogue}>
      {groups.map(group => (
        <View key={group.title} style={styles.section}>
          <AppText accessibilityRole="header" variant="control" style={styles.heading}>{group.title}</AppText>
          <View style={serviceList.group}>
            {group.rows.map(row => <TaskRow key={row.title} {...row} />)}
            {group.savedCab && <SavedCab language={language} />}
          </View>
        </View>
      ))}
      <ProgressSettings language={language} />
    </View>
  );
}

const styles = StyleSheet.create({
  catalogue: { gap: spacing.xl },
  section: { gap: spacing.sm },
  heading: { color: colors.action },
});
