export const isWeb = process.env.EXPO_OS === 'web';
export const homeRoute = isWeb ? '/home' : '/';
