type RequestWithAuthParams<TData = unknown> = {
  url: string;
  method?: HttpMethod;
  headers?: Record<string, string>;
  data?: TData;
  failOnStatusCode?: boolean;
};

const requestWithAuth = <TResponse = unknown, TData = unknown>(
  params: RequestWithAuthParams<TData>,
): Cypress.Chainable<Cypress.Response<TResponse>> => {
  const { url, headers = {}, method = 'GET', data, failOnStatusCode = true } = params;

  return cy.env(['API_URL']).then(({ API_URL }) => {
    return cy.request<TResponse>({
      method,
      url: `${API_URL}${url}`,
      failOnStatusCode,
      headers,
      ...(data !== undefined ? { body: data } : {}),
    });
  });
};

declare global {
  namespace Cypress {
    interface Chainable {
      requestWithAuth<TResponse = unknown, TData = unknown>(
        params: RequestWithAuthParams<TData>,
      ): Chainable<Cypress.Response<TResponse>>;
    }
  }
}

export { requestWithAuth };
