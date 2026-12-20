import { memo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ToggleFeatures, useUserProfile } from '~/entities/User';

import {
  getRouteAdminPanel,
  getRouteHome,
  getRoutePostCreate,
  getRouteProfile,
} from '~/shared/constants/appRoutes';
import { useIsUserAdmin, useUserAuthData, useUserId } from '~/entities/User';
import { useSignOutByUsername } from '~/features/SignInByUsername';
import { Avatar as AvatarDeprecated, AvatarSize } from '~/shared/ui/deprecated/Avatar';
import { Dropdown as DropdownDeprecated } from '~/shared/ui/deprecated/Popups';
import { DropdownItem } from '~/shared/ui/redesigned/Popups';
import { Dropdown } from '~/shared/ui/redesigned/Popups';
import { Avatar } from '~/shared/ui/redesigned/Avatar';
import { AccountMenuDataTestIds } from './AccountMenu.test-ids';

export type AccountMenuProps = PropsWithClassName;

const AccountMenu = memo((props: AccountMenuProps) => {
  const { className } = props;

  const { t } = useTranslation();
  const navigate = useNavigate();

  const isUserAdmin = useIsUserAdmin();
  const userData = useUserAuthData();
  const profile = useUserProfile();
  const userId = useUserId();

  const userAvatarSrc = profile?.avatar ?? '';
  const avatarUserName = userData?.username ?? '';

  const isAdminPanelAvailable = isUserAdmin;

  const signOutByUsername = useSignOutByUsername();

  const onClickSignOut = useCallback(async () => {
    await signOutByUsername();

    navigate(getRouteHome());
  }, [signOutByUsername, navigate]);

  const onClickCreatePost = useCallback(() => {
    navigate(getRoutePostCreate());
  }, [navigate]);

  if (!userData || !userId) {
    return null;
  }

  const items: Array<DropdownItem> = [
    {
      id: AccountMenuDataTestIds.profileDataTestId,
      content: t('menu.profile', { defaultValue: 'Profile' }),
      href: getRouteProfile(userId),
    },
    ...(isAdminPanelAvailable
      ? [
          {
            id: AccountMenuDataTestIds.adminPanelDataTestId,
            content: t('menu.admin-panel', { defaultValue: 'Admin panel' }),
            href: getRouteAdminPanel(),
          },
        ]
      : []),
    {
      id: AccountMenuDataTestIds.postDataTestId,
      content: t('create_post', { defaultValue: 'Create post' }),
      onClick: onClickCreatePost,
    },
    {
      id: AccountMenuDataTestIds.signOutDataTestId,
      content: t('sign_out.action', { defaultValue: 'Sign out' }),
      onClick: onClickSignOut,
    },
  ];

  return (
    <ToggleFeatures
      feature="redesign"
      on={
        <Dropdown
          direction="bottom-left"
          trigger={
            <Avatar
              src={userAvatarSrc}
              username={avatarUserName}
              size="xs"
              data-testid={AccountMenuDataTestIds.avatarTriggerDataTestId}
            />
          }
          items={items}
          className={className}
        />
      }
      off={
        <DropdownDeprecated
          direction="bottom-left"
          trigger={
            <AvatarDeprecated
              src={userAvatarSrc}
              size={AvatarSize.XS}
              data-testid={AccountMenuDataTestIds.avatarTriggerDataTestId}
            />
          }
          items={items}
          className={className}
        />
      }
    />
  );
});

export default AccountMenu;
