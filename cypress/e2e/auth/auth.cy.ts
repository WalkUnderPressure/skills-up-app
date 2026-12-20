import { getRouteHome, getRouteProfile } from '~/shared/constants/appRoutes';
import { SignInBtnDataTestId } from '~/widgets/Navbar/constants';
import { ProfilePageDataTestId } from '~/pages/ProfilePage/constants';
import { AccountMenuDataTestIds } from '~/features/AccountMenu/ui/AccountMenu/AccountMenu.test-ids';

describe('Auth - Sign Out', () => {
  beforeEach(() => {
    cy.login();
  });

  it('signs out and shows unauthorized UI', () => {
    // Visit protected page - should work when authenticated
    cy.visit(getRouteProfile('1'));
    cy.getByDataTestId(ProfilePageDataTestId).should('exist');

    // Open account menu (click avatar to reveal dropdown)
    cy.getByDataTestId(AccountMenuDataTestIds.avatarTriggerDataTestId).click();

    // Click sign out item
    cy.getByDataTestId(AccountMenuDataTestIds.signOutDataTestId).click();

    // Should be redirected to home
    cy.location('pathname').should('eq', getRouteHome());

    // Should show Sign in button (unauthorized state)
    cy.getByDataTestId(SignInBtnDataTestId).should('exist');
  });

  it('remains unauthorized after page reload', () => {
    // Visit a page so the Navbar/AccountMenu is rendered
    cy.visit(getRouteHome());

    // Open account menu and sign out
    cy.getByDataTestId(AccountMenuDataTestIds.avatarTriggerDataTestId).click();
    cy.getByDataTestId(AccountMenuDataTestIds.signOutDataTestId).click();

    // Should be redirected to home
    cy.location('pathname').should('eq', getRouteHome());

    // Reload page - should still be unauthorized (cookie cleared by backend)
    cy.reload();

    // Should still show Sign in button
    cy.getByDataTestId(SignInBtnDataTestId).should('exist');

    // Visiting protected page should redirect to home
    cy.visit(getRouteProfile('1'));
    cy.location('pathname').should('eq', getRouteHome());
    cy.getByDataTestId(SignInBtnDataTestId).should('exist');
  });
});
