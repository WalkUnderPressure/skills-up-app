import { authApiRoutes } from '~/features/SignInByUsername/api/authApiRoutes';
import { LS_USER_DATA } from '~/shared/constants/localStorage';

const logout = () => {
  cy.env(['API_URL', 'auth']).then(({ API_URL }) => {
    cy.request({
      method: 'POST',
      url: `${API_URL}${authApiRoutes.signOut}`,
    }).then(() => {
      window.localStorage.removeItem(LS_USER_DATA);
    });
  });
};

declare global {
  namespace Cypress {
    interface Chainable {
      logout: () => Chainable<void>;
    }
  }
}

export { logout };
