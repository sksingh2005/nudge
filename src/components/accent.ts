import { createContext, use } from 'react';

import { colors } from '@/theme';

/** The main colour of the app being practised. Seekho Pay is blue, and everything else is green. */
export const AccentContext = createContext<string>(colors.action);
export const useAccent = () => use(AccentContext);
