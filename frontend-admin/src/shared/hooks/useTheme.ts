import { useCallback } from 'react';
import { useUIStore } from '@/app/store/uiStore';

export function useTheme() {
  const { theme, setTheme } = useUIStore();

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }, [theme, setTheme]);

  const isDark = theme === 'dark';

  return {
    theme,
    setTheme,
    toggleTheme,
    isDark,
  };
}
