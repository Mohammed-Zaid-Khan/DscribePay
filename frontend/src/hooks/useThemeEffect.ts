import { useEffect } from 'react';
import { useUiStore } from '../store/uiStore';

/** Puts the chosen theme on <html data-theme>. */
export const useThemeEffect = (): void => {
  const theme = useUiStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
};
