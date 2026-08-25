import { PropsWithChildren, useCallback, useEffect, useMemo, useState } from 'react';

import { ThemesMap, ThemeContext, ThemesMapKey } from '../lib/ThemeContext';
import { useUserSettings } from '~/entities/User';

export const DEFAULT_ALT_THEME = ThemesMap.Dark;
export const DEFAULT_THEME = ThemesMap.Light;

const updateThemeInExternalStorages = (nextTheme: ThemesMapKey) => {
  document.documentElement.dataset.theme = nextTheme;
};

type ThemeProviderProps = {
  initTheme?: ThemesMapKey;
} & PropsWithChildren;

const ThemeProvider = (props: ThemeProviderProps) => {
  const { children, initTheme } = props;

  const [isThemeInited, setThemeInited] = useState(false);

  const initUserTheme = useUserSettings().theme;

  const [theme, setTheme] = useState<ThemesMapKey>(() => {
    const themeInitValue = initTheme || initUserTheme || DEFAULT_THEME;

    updateThemeInExternalStorages(themeInitValue);

    return themeInitValue;
  });

  const updateTheme = useCallback((nextTheme: ThemesMapKey) => {
    updateThemeInExternalStorages(nextTheme);

    setTheme(nextTheme);
  }, []);

  useEffect(() => {
    if (initUserTheme && !isThemeInited) {
      updateTheme(initUserTheme);
      setThemeInited(true);
    }
  }, [updateTheme, initUserTheme, isThemeInited]);

  const defaultProviderProps = useMemo(
    () => ({ theme, setTheme: updateTheme }),
    [theme, updateTheme],
  );

  return <ThemeContext.Provider value={defaultProviderProps}>{children}</ThemeContext.Provider>;
};

export default ThemeProvider;
