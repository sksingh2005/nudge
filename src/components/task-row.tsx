import type { Href } from 'expo-router';
import { ForwardIcon } from '@/components/forward-label';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Art, type Picture } from '@/components/art';
import { PressLink } from '@/components/press-link';
import { serviceList } from '@/components/service-list';
import { layout } from '@/theme';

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
      <ForwardIcon />
    </PressLink>
  );
}
