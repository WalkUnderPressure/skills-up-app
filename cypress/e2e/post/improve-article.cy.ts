import React from 'react';

import { postDetailsReducer } from '~/entities/Post/model/slices/postDetailsSlice';
import { ImprovePostPanel } from '~/features/ImprovePost';
import { Post } from '~/entities/Post';

const post: Post = {
  id: 'post-1',
  title: 'Old title',
  subtitle: '',
  img: '',
  views: 0,
  createdAt: 1,
  tags: ['SCIENCE'],
  blocks: [],
  userId: 'user-1',
  published: true,
};

describe('Improve post panel', () => {
  it('shows the button only for a permitted owner', () => {
    cy.mount(React.createElement(ImprovePostPanel, { post }), {
      providerOptions: {
        store: {
          initialReducers: { postDetails: postDetailsReducer },
          initialState: {
            user: {
              authData: { id: 'user-1', username: 'owner', roles: ['USER'] },
              isInitialized: true,
              profile: null,
            },
            postDetails: { isLoading: false, data: post },
          },
        },
      },
    });

    cy.getByDataTestId('improve-post-open').should('exist');
  });

  it('hides the button for GUEST', () => {
    cy.mount(React.createElement(ImprovePostPanel, { post }), {
      providerOptions: {
        store: {
          initialReducers: { postDetails: postDetailsReducer },
          initialState: {
            user: {
              authData: null,
              isInitialized: true,
              profile: null,
            },
            postDetails: { isLoading: false, data: post },
          },
        },
      },
    });

    cy.getByDataTestId('improve-post-open').should('not.exist');
  });

  it('accepts a proposal with a mocked endpoint', () => {
    cy.intercept('POST', '**/api/agent/runs', {
      statusCode: 200,
      headers: { 'content-type': 'text/event-stream' },
      body:
        'data: {"type":"start","runId":"run-1"}\n\n' +
        'data: {"type":"text","delta":"Review complete"}\n\n' +
        'data: {"type":"approval","proposalId":"proposal-1","postId":"post-1","before":{"title":"Old title","tags":["science"]},"after":{"title":"New title","tags":["science","ai"]}}\n\n' +
        'data: {"type":"done"}\n\n',
    }).as('agentRun');

    cy.intercept('POST', '**/api/agent/proposals/proposal-1/accept', {
      statusCode: 200,
      body: {
        post: { id: 'post-1', title: 'New title', tags: ['science', 'ai'] },
      },
    }).as('acceptProposal');

    cy.intercept('POST', '**/api/agent/proposals/proposal-2/reject', {
      statusCode: 204,
      body: '',
    }).as('rejectProposal');

    cy.mount(React.createElement(ImprovePostPanel, { post }), {
      providerOptions: {
        store: {
          initialReducers: { postDetails: postDetailsReducer },
          initialState: {
            user: {
              authData: { id: 'user-1', username: 'owner', roles: ['USER'] },
              isInitialized: true,
              profile: null,
            },
            postDetails: { isLoading: false, data: post },
          },
        },
      },
    });
    cy.getByDataTestId('improve-post-open').click();
    cy.contains('Start improvement').click();
    cy.wait('@agentRun');
    cy.contains('Proposed changes').should('exist');
    cy.contains('Accept').click();
    cy.wait('@acceptProposal');
  });

  it('shows retry for a mock stream error', () => {
    cy.intercept('POST', '**/api/agent/runs', {
      statusCode: 429,
      headers: { 'Retry-After': '30' },
      body: { code: 'RATE_LIMITED', message: 'Slow down' },
    }).as('agentRunError');

    cy.mount(React.createElement(ImprovePostPanel, { post }), {
      providerOptions: {
        store: {
          initialReducers: { postDetails: postDetailsReducer },
          initialState: {
            user: {
              authData: { id: 'user-1', username: 'owner', roles: ['USER'] },
              isInitialized: true,
              profile: null,
            },
            postDetails: { isLoading: false, data: post },
          },
        },
      },
    });
    cy.getByDataTestId('improve-post-open').click();
    cy.contains('Start improvement').click();
    cy.contains('Rate limited').should('exist');
    cy.contains('Retry').should('exist');
  });

  it('supports canceling a delayed run', () => {
    cy.intercept('POST', '**/api/agent/runs', (request) => {
      request.reply({
        delay: 1000,
        statusCode: 200,
        body: 'data: {"type":"start","runId":"run-1"}\n\n' + 'data: {"type":"done"}\n\n',
      });
    }).as('delayedRun');

    cy.mount(React.createElement(ImprovePostPanel, { post }), {
      providerOptions: {
        store: {
          initialReducers: { postDetails: postDetailsReducer },
          initialState: {
            user: {
              authData: { id: 'user-1', username: 'owner', roles: ['USER'] },
              isInitialized: true,
              profile: null,
            },
            postDetails: { isLoading: false, data: post },
          },
        },
      },
    });
    cy.getByDataTestId('improve-post-open').click();
    cy.contains('Start improvement').click();
    cy.contains('Cancel').click();
    cy.contains('Run cancelled').should('exist');
  });

  it('rejects a proposal with a mocked endpoint', () => {
    cy.intercept('POST', '**/api/agent/runs', {
      statusCode: 200,
      headers: { 'content-type': 'text/event-stream' },
      body:
        'data: {"type":"start","runId":"run-2"}\n\n' +
        'data: {"type":"approval","proposalId":"proposal-2","postId":"post-1","before":{"title":"Old title","tags":["science"]},"after":{"title":"New title","tags":["science","ai"]}}\n\n' +
        'data: {"type":"done"}\n\n',
    }).as('agentRun');
    cy.intercept('POST', '**/api/agent/proposals/proposal-2/reject', {
      statusCode: 204,
      body: '',
    }).as('rejectProposal');

    cy.mount(React.createElement(ImprovePostPanel, { post }), {
      providerOptions: {
        store: {
          initialReducers: { postDetails: postDetailsReducer },
          initialState: {
            user: {
              authData: { id: 'user-1', username: 'owner', roles: ['USER'] },
              isInitialized: true,
              profile: null,
            },
            postDetails: { isLoading: false, data: post },
          },
        },
      },
    });
    cy.getByDataTestId('improve-post-open').click();
    cy.contains('Start improvement').click();
    cy.wait('@agentRun');
    cy.contains('Reject').click();
    cy.wait('@rejectProposal');
  });

  it('hides the button for a USER on another user post', () => {
    cy.mount(React.createElement(ImprovePostPanel, { post }), {
      providerOptions: {
        store: {
          initialReducers: { postDetails: postDetailsReducer },
          initialState: {
            user: {
              authData: { id: 'user-2', username: 'other', roles: ['USER'] },
              isInitialized: true,
              profile: null,
            },
            postDetails: { isLoading: false, data: post },
          },
        },
      },
    });
    cy.getByDataTestId('improve-post-open').should('not.exist');
  });
});
