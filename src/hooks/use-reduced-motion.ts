import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Follows the system setting while the app is open. Reanimated's hook reads it only at launch. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced, () => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => subscription.remove();
  }, []);

  return reduced;
}
