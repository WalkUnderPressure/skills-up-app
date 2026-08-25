import { ThemesMapKey } from '~/app/providers/ThemeProvider';

export type UserSettings = {
  theme?: ThemesMapKey;
  lang?: string;
};
