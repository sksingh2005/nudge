import { useRouter } from 'expo-router';

import { LanguageList } from '@/components/language-list';
import { Screen } from '@/components/screen';
import { homeRoute } from '@/home-route';
import { useStrings } from '@/i18n/language';

export function LanguageSettings() {
  const router = useRouter();
  const t = useStrings();
  return (
    <Screen title={t.changeLanguage}>
      <LanguageList
        onChoose={() => (router.canGoBack() ? router.back() : router.replace(homeRoute))}
      />
    </Screen>
  );
}
