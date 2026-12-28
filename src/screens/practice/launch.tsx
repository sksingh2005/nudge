import { useState } from 'react';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { useAccent } from '@/components/accent';
import { AppText } from '@/components/app-text';
import { Art } from '@/components/art';
import { Press } from '@/components/press';
import { fillGoal, formatInr } from '@/recipe/describe';
import { words as t } from '@/recipe/pay-home';
import { products, productIds } from '@/recipe/shopping';
import type { Recipe } from '@/recipe/types';
import { colors, layout, radius, spacing } from '@/theme';
import { firstLetter } from './shop-row';
import { icons } from './pay-home-view';
import { usePractice } from './provider';
import { CabRoute } from './steps/cab-route';
import { info, photo } from './steps/food';
import { SareePhoto } from './steps/shopping-presentation';

export function launchLabel(recipe: Recipe) {
  const first = recipe.steps[0];
  if (first.kind === 'request') return t('अनुरोध देखें', 'विनंती पाहा', 'View request');
  if (first.kind === 'caller') return t('कॉल देखें', 'कॉल पाहा', 'View call');
  if (first.kind === 'pay-home') return t('भुगतान ऐप खोलें', 'पेमेंट ॲप उघडा', 'Open payment app');
  if (recipe.picture === 'cab') return t('कहाँ जाना है?', 'कुठे जायचं?', 'Where to?');
  if (recipe.picture === 'food') return t('सभी रेस्टोरेंट देखें', 'सर्व रेस्टॉरंट पाहा', 'Browse restaurants');
  switch (recipe.id) {
    case 'bus':
      return first.kind === 'date'
        ? t('तारीख चुनें', 'तारीख निवडा', 'Choose travel date')
        : t('शहर चुनें', 'शहर निवडा', 'Choose city');
    case 'train':
      return t('स्टेशन खोजें', 'स्थानक शोधा', 'Search stations');
    case 'shopping':
      return t('सभी साड़ियाँ देखें', 'सर्व साड्या पाहा', 'Browse sarees');
    case 'doctor':
      return t('डॉक्टर खोजें', 'डॉक्टर शोधा', 'Find a doctor');
    case 'gas':
      return t('सिलेंडर बुक करें', 'सिलिंडर बुक करा', 'Book a refill');
    case 'electricity':
      return t('बिजली कंपनी चुनें', 'वीज कंपनी निवडा', 'Choose electricity provider');
    case 'recharge':
      return t('मोबाइल नंबर चुनें', 'मोबाइल नंबर निवडा', 'Choose mobile number');
    default:
      return first.title;
  }
}

export function Launch({ begin }: { begin: (selection?: string) => void }) {
  const { attempt, language: l, checkout } = usePractice();
  const [compare, setCompare] = useState(false);
  const compareLabel = t('साड़ियों की तुलना करें', 'साड्यांची तुलना करा', 'Compare sarees')[l];
  const accent = useAccent();
  const { id, picture, goal, route, steps } = attempt.recipe;
  const first = steps[0];
  const summary = fillGoal(goal.short, attempt, l);
  const disabled = !checkout.loaded;
  const title = launchLabel(attempt.recipe)[l];
  const arrow = (
    <SymbolView
      aria-hidden
      name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
      size={22}
      tintColor={accent}
    />
  );
  const task = (
    <AppText variant="control" accessibilityLiveRegion="polite">
      {summary}
    </AppText>
  );

  if (id === 'bus' || id === 'train')
    return (
      <>
        <Press
          label={title + ', ' + summary}
          disabled={disabled}
          onPress={() => begin()}
          style={[s.card, { borderTopWidth: 4, borderTopColor: accent }]}
        >
          <View style={s.row}>
            <Art picture={picture} size={48} />
            <View style={s.grow}>
              <AppText variant="small">{t('कहाँ से', 'कुठून', 'From')[l]}</AppText>
              <AppText variant="lead">
                {route.from[l]} {route.fromCode}
              </AppText>
            </View>
            {arrow}
          </View>
          <View style={[s.row, s.divider]}>
            <SymbolView
              aria-hidden
              name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
              size={26}
              tintColor={accent}
            />
            <View style={s.grow}>
              <AppText variant="small">{t('कहाँ तक', 'कुठपर्यंत', 'To')[l]}</AppText>
              <AppText variant="lead">{route.to[l]}</AppText>
            </View>
          </View>
          <View style={[s.row, s.divider]}>
            <SymbolView
              aria-hidden
              name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
              size={24}
              tintColor={accent}
            />
            <AppText variant="control" style={s.grow}>
              {summary}
            </AppText>
          </View>
        </Press>
      </>
    );

  if (id === 'shopping')
    return (
      <>
        {task}
        <Press
          testID="compare-sarees"
          label={compareLabel}
          accessibilityState={{ expanded: compare }}
          onPress={() => setCompare(!compare)}
          style={[s.row, { minHeight: layout.touch }]}
        >
          <SymbolView
            aria-hidden
            name={{ ios: 'rectangle.split.2x1', android: 'compare_arrows', web: 'compare_arrows' }}
            size={25}
            tintColor={accent}
          />
          <AppText variant="control" style={[s.grow, { color: accent }]}>
            {compareLabel}
          </AppText>
          <AppText variant="lead">{compare ? '−' : '+'}</AppText>
        </Press>
        <View style={s.grid}>
          {productIds.map((key) => {
            const item = products[key];
            return (
              <Press
                key={key}
                testID={'preview-' + key}
                label={[
                  item.name[l],
                  formatInr(item.price),
                  item.rating[l],
                  ...(compare ? [item.fabric[l], item.fulfilment[l], item.returns[l]] : []),
                ].join(', ')}
                disabled={disabled}
                onPress={() => begin(key)}
                style={s.tile}
              >
                <SareePhoto id={key} style={s.photo} />
                <View style={s.copy}>
                  <AppText variant="control">{item.name[l]}</AppText>
                  <AppText variant="lead">{formatInr(item.price)}</AppText>
                  <AppText variant="small" style={{ color: colors.shopRating }}>
                    {item.rating[l]}
                  </AppText>
                  {compare && (
                    <View style={s.divider}>
                      <AppText variant="small">{item.fabric[l]}</AppText>
                      <AppText variant="control">{item.fulfilment[l]}</AppText>
                      <AppText variant="small">{item.returns[l]}</AppText>
                    </View>
                  )}
                </View>
              </Press>
            );
          })}
        </View>
      </>
    );

  if (picture === 'food' && first.kind === 'choose')
    return (
      <>
        {task}
        <View style={s.grid}>
          {first.options.map((option) => {
            const [rating, eta] = info(option.id);
            return (
              <Press
                key={option.id}
                testID={'preview-' + option.id}
                label={[option.label[l], rating, eta].join(', ')}
                disabled={disabled}
                onPress={() => begin(option.id)}
                style={s.tile}
              >
                <Image source={photo[option.id]} contentFit="cover" style={s.photo} />
                <View style={s.copy}>
                  <AppText variant="control">{option.label[l]}</AppText>
                  <AppText variant="small">{option.detail?.[l]}</AppText>
                  <AppText variant="small" style={{ color: colors.action }}>
                    ★ {rating} · {eta} {t('मिनट', 'मिनिटे', 'min')[l]}
                  </AppText>
                </View>
              </Press>
            );
          })}
        </View>
      </>
    );

  if (first.kind === 'pay-home')
    return (
      <>
        <View style={[s.card, { backgroundColor: colors.paySoft }]}>
          <AppText variant="small">
            {goal.facts[0]?.value && fillGoal(goal.facts[0].value, attempt, l)}
          </AppText>
          <AppText variant="title">{summary}</AppText>
          <Press
            testID="quick-payment"
            label={first.tiles[first.target][l]}
            disabled={disabled}
            onPress={() => begin(first.target)}
            style={[s.row, s.payment]}
          >
            <SymbolView aria-hidden name={icons[first.target]} size={32} tintColor={colors.pay} />
            <AppText variant="control" style={s.grow}>
              {first.tiles[first.target][l]}
            </AppText>
            {arrow}
          </Press>
        </View>
        {goal.facts
          .slice(1)
          .filter(
            (fact) =>
              !summary.includes(fillGoal(fact.value, attempt, l)) &&
              fact.value[l] !== first.tiles[first.target][l],
          )
          .map((fact) => (
            <View key={fact.label.en} style={s.row}>
              <AppText variant="small" style={s.grow}>
                {fact.label[l]}
              </AppText>
              <AppText variant="control" style={s.grow}>
                {fillGoal(fact.value, attempt, l)}
              </AppText>
            </View>
          ))}
      </>
    );

  if (first.kind === 'choose')
    return (
      <>
        {picture === 'cab' && <CabRoute compact />}
        {first.sample ? (
          <View style={s.card}>
            <AppText variant="small">{first.sample.label[l]}</AppText>
            <AppText variant="control">{first.sample.value[l]}</AppText>
          </View>
        ) : picture === 'cab' ? (
          <View style={s.copy}>
            <AppText variant="control">
              {fillGoal(goal.facts[0].value, attempt, l)} → {fillGoal(goal.facts[1].value, attempt, l)}
            </AppText>
            <AppText variant="small">{summary}</AppText>
          </View>
        ) : (
          <View style={[s.row, s.card]}>
            <Art picture={picture} size={52} />
            <AppText variant="control" style={s.grow}>
              {id === 'gas' ? fillGoal(goal.facts[0].value, attempt, l) + ' · ' : ''}
              {summary}
            </AppText>
          </View>
        )}
        <AppText variant="lead">{first.label[l]}</AppText>
        {first.options.map((option) => (
          <Press
            key={option.id}
            disabled={disabled}
            testID={'preview-' + option.id}
            label={[option.label[l], option.detail?.[l]].filter(Boolean).join(', ')}
            style={[s.card, s.row]}
            onPress={() => begin(option.id)}
          >
            <View style={[s.badge, { backgroundColor: accent }]}>
              {picture === 'cab' ? (
                <SymbolView
                  aria-hidden
                  name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                  size={23}
                  tintColor={colors.card}
                />
              ) : (
                <AppText variant="control" style={{ color: colors.card }}>
                  {firstLetter(option.label[l].split(' ').at(id === 'doctor' ? -1 : 0) ?? '')}
                </AppText>
              )}
            </View>
            <View style={s.grow}>
              <AppText variant="control">{option.label[l]}</AppText>
              {option.detail && <AppText variant="small">{option.detail[l]}</AppText>}
            </View>
            {arrow}
          </Press>
        ))}
      </>
    );

  return (
    <View style={s.card}>
      <Art picture={picture} size={52} />
      {task}
      {goal.facts.map((fact) => (
        <AppText key={fact.label.en}>{fillGoal(fact.value, attempt, l)}</AppText>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    padding: spacing.md,
    gap: spacing.md,
    borderRadius: radius.tile,
    borderColor: colors.actionSoft,
    borderWidth: 1,
    backgroundColor: colors.card,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  grow: { flex: 1 },
  payment: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.tile,
    minHeight: layout.touch,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line, paddingTop: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: {
    flexBasis: 138,
    flexGrow: 1,
    backgroundColor: colors.card,
    overflow: 'hidden',
    borderRadius: radius.tile,
    borderWidth: 1,
    borderColor: colors.actionSoft,
  },
  photo: { height: 142, width: '100%' },
  copy: { padding: spacing.sm, gap: spacing.xs },
  badge: { width: 44, height: 44, borderRadius: radius.full, justifyContent: 'center', alignItems: 'center' },
});
