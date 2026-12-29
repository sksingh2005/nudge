import { loadTextSize } from '@/text-size';
import { Mukta_400Regular } from '@expo-google-fonts/mukta/400Regular';
import { Mukta_500Medium } from '@expo-google-fonts/mukta/500Medium';
import { Mukta_600SemiBold } from '@expo-google-fonts/mukta/600SemiBold';
import { Mukta_700Bold } from '@expo-google-fonts/mukta/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router/stack';
import { usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { getRecordingPermissionsAsync } from 'expo-audio';
import { useEffect } from 'react';
import { Alert } from 'react-native';

import { permission } from '@/audio/microphone';
import { strings } from '@/i18n/strings';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { loadLanguage, useLanguage } from '@/i18n/language';
import { loadName } from '@/learner';
import { useLoadScriptFont, useScriptFont } from '@/script-fonts';
import { colors, fonts, radius, type } from '@/theme';

const isWeb = process.env.EXPO_OS === 'web';

// Keeps Home behind a screen that was opened by a link. The web has its own history.
export const unstable_settings = isWeb ? {} : { anchor: 'index' };

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Mukta_400Regular,
    Mukta_500Medium,
    Mukta_600SemiBold,
    Mukta_700Bold,
  });
  const scriptLoaded = useLoadScriptFont();
  const headerFont = useScriptFont(fonts.semiBold);
  const reducedMotion = useReducedMotion();
  const language = useLanguage();
  const inDemo = usePathname() === '/demo';
  // The web sends its pages from the server, so it cannot wait for the saved language.
  const ready = (loaded || error !== null) && (isWeb || language !== undefined);

  useEffect(() => {
    loadLanguage();
    loadName();
    loadTextSize();
  }, []);

  // Only the splash waits for the learner's script. A later language change must not blank the app.
  useEffect(() => {
    if (ready && scriptLoaded) SplashScreen.hideAsync();
  }, [ready, scriptLoaded]);

  useEffect(() => {
    if (!ready || isWeb || !language || inDemo) return;
    let cancelled = false;
    getRecordingPermissionsAsync().then(({ status }) => {
      if (cancelled || status !== 'undetermined') return;
      const t = strings[language];
      Alert.alert('Nudge', t.micReason, [{ text: t.goOn, onPress: () => void permission(true) }]);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [ready, language, inDemo]);

  // If a font fails, carry on with the system font rather than a blank screen.
  if (!ready) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.card },
          headerStyle: { backgroundColor: colors.card },
          headerShadowVisible: false,
          headerTintColor: colors.ink,
          headerTitleStyle: { fontFamily: headerFont, fontSize: type.lead.fontSize },
          headerBackButtonDisplayMode: 'minimal',
          // Android slides sideways and back again. iOS reads this as its own push.
          animation: reducedMotion ? 'fade' : 'ios_from_right',
        }}>
        {/* Home shows the logo and the companion instead of a navigation bar. */}
        <Stack.Screen name="index" options={{ title: 'Nudge', headerShown: false }} />
        <Stack.Screen name="home" options={{ title: 'Nudge', headerShown: false }} />
        <Stack.Screen name="demo" options={{ title: 'Nudge · 1-minute demo', headerShown: false }} />
        {/* A practice app brings its own bar, so that it never looks like the rest of Nudge. */}
        <Stack.Screen name="practice/[recipeId]" options={{ headerShown: false }} />
        <Stack.Screen name="safety" options={{ headerShown: !isWeb }} />
        <Stack.Screen name="upi" options={{ headerShown: !isWeb }} />
        {/* The web shows the Bus or Train choice as a full page. */}
        {!isWeb && (
          <Stack.Screen
            name="ticket"
            options={{
              presentation: 'formSheet',
              sheetAllowedDetents: 'fitToContents',
              sheetGrabberVisible: true,
              // iOS picks its own corners. Android would leave them square.
              sheetCornerRadius: process.env.EXPO_OS === 'android' ? radius.sheet : undefined,
              headerShown: false,
            }}
          />
        )}
      </Stack>
    </>
  );
}
