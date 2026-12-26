import type { Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Art, type Picture } from '@/components/art';
import { PressLink } from '@/components/press-link';
import { serviceList } from '@/components/service-list';
import { colors, layout } from '@/theme';

export function TaskRow({
  href,
  picture,
  title,
  detail,
  label = detail ? `${title}. ${detail}` : title,
  replace,
}: {
  href: Href;
  picture: Picture;
  title: string;
  detail?: string;
  label?: string;
  replace?: boolean;
}) {
  return (
    <PressLink haptic href={href} replace={replace} label={label} style={serviceList.row}>
      <Art picture={picture} size={layout.pictogram} />
      <View style={serviceList.words}>
        <AppText variant="lead">{title}</AppText>
        {detail && <AppText variant="small">{detail}</AppText>}
      </View>
      <SymbolView
        aria-hidden
        name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
        size={layout.icon}
        tintColor={colors.action}
      />
    </PressLink>
  );
}
