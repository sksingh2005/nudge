import { AndroidHaptics, impactAsync, ImpactFeedbackStyle, performAndroidHapticsAsync } from 'expo-haptics';

/** A light tap under the finger. It does nothing on the web, and a failure never reaches the tap. */
export function tapHaptic() {
  if (process.env.EXPO_OS === 'web') return;
  const tap =
    process.env.EXPO_OS === 'android'
      ? performAndroidHapticsAsync(AndroidHaptics.Virtual_Key)
      : impactAsync(ImpactFeedbackStyle.Light);
  tap.catch(() => {});
}
