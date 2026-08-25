import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useFeatureFlags, useUpdateUserData } from '~/entities/User';
import { Toggle } from '~/shared/ui/redesigned/Toggle';
import { Card } from '~/shared/ui/redesigned/Card';
import { Text } from '~/shared/ui/redesigned/Text';
import classNames from '~/shared/lib/classNames';
import { HStack, VStack } from '~/shared/ui/redesigned/Stack';
import { LangSwitcher } from '~/widgets/LangSwitcher';
import { ThemeSwitcher } from '~/widgets/ThemeSwitcher';

type SettingsPageProps = PropsWithClassName;

const SettingsPage = memo((props: SettingsPageProps) => {
  const { className } = props;

  const { t } = useTranslation(['common', 'pages.settings']);

  const featureFlags = useFeatureFlags();
  const isRedesignEnabled = featureFlags.redesign;

  const updateUserData = useUpdateUserData();
  const [isSettingsUpdate, setIsSettingsUpdate] = useState(false);

  const onRedesignEnabledChange = (newRedesignEnabled: boolean) => {
    setIsSettingsUpdate(true);

    updateUserData({
      features: {
        redesign: newRedesignEnabled,
      },
    }).finally(() => {
      setIsSettingsUpdate(false);
    });
  };

  return (
    <VStack className={classNames('', {}, [className])} gap="24">
      <Card fullW>
        <Text title={t('menu.settings', { defaultValue: 'Settings' })} />

        <Toggle
          label={t('select-design', { defaultValue: 'Show new design', ns: 'pages.settings' })}
          enabled={isRedesignEnabled}
          onChange={onRedesignEnabledChange}
          disabled={isSettingsUpdate}
        />
      </Card>

      <Card fullW>
        <Text title={t('menu.preferences', { defaultValue: 'Preferences' })} />

        <HStack gap="8">
          <Text
            text={t('select-language', { defaultValue: 'Select language', ns: 'pages.settings' })}
          />

          <LangSwitcher short={true} />
        </HStack>

        <HStack gap="8">
          <Text text={t('select-theme', { defaultValue: 'Select theme', ns: 'pages.settings' })} />

          <ThemeSwitcher />
        </HStack>
      </Card>
    </VStack>
  );
});

export default SettingsPage;
