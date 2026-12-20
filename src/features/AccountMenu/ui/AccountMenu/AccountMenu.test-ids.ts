type AccountMenuDataTestIdProps = Partial<{
  avatarTriggerDataTestId: string;
  profileDataTestId: string;
  adminPanelDataTestId: string;
  postDataTestId: string;
  signOutDataTestId: string;
}>;

const AccountMenuDataTestIds = Object.freeze({
  avatarTriggerDataTestId: 'AccountMenuAvatarTrigger',
  profileDataTestId: 'AccountMenuProfile',
  adminPanelDataTestId: 'AccountMenuAdminPanel',
  postDataTestId: 'AccountMenuPost',
  signOutDataTestId: 'AccountMenuSignOut',
} satisfies Required<AccountMenuDataTestIdProps>);

export { AccountMenuDataTestIds };
export type { AccountMenuDataTestIdProps };
