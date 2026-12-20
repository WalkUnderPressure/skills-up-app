import { authApiRoutes } from '~/features/SignInByUsername/api/authApiRoutes';
import { LS_USER_DATA } from '~/shared/constants/localStorage';
import { SignInResponseData } from '~/features/SignInByUsername';

type UserAuthData = {
  username?: string;
  password?: string;
};

const login = (authData?: UserAuthData) => {
  cy.env(['API_URL', 'auth']).then(({ API_URL, auth }) => {
    const username = authData?.username ?? auth.username;
    const password = authData?.password ?? auth.password;

    cy.session([username, password], () => {
      cy.request<SignInResponseData>({
        method: 'POST',
        url: `${API_URL}${authApiRoutes.signIn}`,
        body: {
          username,
          password,
        },
      }).then((response) => {
        const userData = response.body.user;

        if (userData.id) {
          window.localStorage.setItem(LS_USER_DATA, JSON.stringify(userData));
        }
      });
    });
  });
};

declare global {
  namespace Cypress {
    interface Chainable {
      login: (authData?: UserAuthData) => Chainable<void>;
    }
  }
}

export { login };
