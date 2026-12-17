import { useEffect } from 'react';
import { useUiStore } from '../store/uiStore';

/**
 * Puts the chosen theme on <html data-theme>, and matches the phone's status bar
 * (the theme-color meta tag) to the header, so an installed app looks seamless.
 */
export const useThemeEffect = (): void => {
  const theme = useUiStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const surface = getComputedStyle(root).getPropertyValue('--surface').trim();
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta && surface) meta.content = surface;
  }, [theme]);
};
