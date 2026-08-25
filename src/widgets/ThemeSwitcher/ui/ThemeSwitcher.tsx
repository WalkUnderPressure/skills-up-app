import { memo, useState } from 'react';

import { useTheme } from '~/app/providers/ThemeProvider';
import { Button, ButtonTheme } from '~/shared/ui/deprecated/Button';
import classNames from '~/shared/lib/classNames';

import ThemeSwitch from '~/shared/assets/icons/theme-switch.svg';
import ThemeIcon from '~/shared/assets/icons/theme.svg';
import { ToggleFeatures } from '~/entities/User';
import { useUpdateUserData } from '~/entities/User/model/services/updateUserData';

type ThemeSwitcherProps = PropsWithClassName;

const ThemeSwitcher = memo((props: ThemeSwitcherProps) => {
  const { className } = props;

  const { switchTheme } = useTheme();

  const [isLoading, setIsLoading] = useState(false);
  const updateUserData = useUpdateUserData();

  const onThemeSwitch = () => {
    switchTheme((nextTheme) => {
      setIsLoading(true);

      updateUserData({
        settings: {
          theme: nextTheme,
        },
      }).finally(() => {
        setIsLoading(false);
      });
    });
  };

  return (
    <Button
      theme={ButtonTheme.CLEAR}
      className={classNames('', {}, [className])}
      onClick={onThemeSwitch}
      disabled={isLoading}
    >
      <ToggleFeatures
        feature="redesign"
        on={<ThemeIcon width={32} height={32} fill="var(--redesigned-icon)" />}
        off={<ThemeSwitch width={32} height={32} fill="var(--theme-switch-bg)" />}
      />
    </Button>
  );
});

export default ThemeSwitcher;
