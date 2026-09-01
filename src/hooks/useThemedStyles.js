import { useMemo } from 'react';
import { useTheme } from '../store/ThemeContext';

export function useThemedStyles(factory) {
  const { palette } = useTheme();
  return useMemo(() => factory(palette), [factory, palette]);
}
