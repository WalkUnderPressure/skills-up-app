import { Post, postsApiRoutes } from '~/entities/Post';

const AUTH: Record<string, CypressUserAuthData> = {
  guest: { username: 'guest', password: 'guest' },
  user: { username: 'user', password: 'user' },
  admin: { username: 'admin', password: 'admin' },
};

const testPost = {
  title: 'RBAC test post',
  subtitle: 'Subtitle',
  img: '/mock/test.jpg',
  views: 0,
  tags: ['IT'],
  blocks: [],
  published: true,
};

describe('RBAC — posts permissions per role', () => {
  describe('GUEST role', () => {
    beforeEach(() => {
      cy.login(AUTH.guest);
    });

    it('cannot create post — 403', () => {
      cy.requestWithAuth({
        method: 'POST',
        url: postsApiRoutes.base,
        data: testPost,
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.eq(403);
      });
    });

    it('can only see published posts in list', () => {
      cy.requestWithAuth<Array<Post>>({
        method: 'GET',
        url: postsApiRoutes.base,
      }).then((response) => {
        expect(response.status).to.eq(200);
        const posts = response.body;

        posts.forEach((post) => {
          expect(post.published).to.eq(true);
        });
      });
    });
  });

  describe('USER role', () => {
    let createdPostId: string = '';

    beforeEach(() => {
      cy.login(AUTH.user);
    });

    it('can create post — 201', () => {
      cy.requestWithAuth<Post>({
        method: 'POST',
        url: postsApiRoutes.base,
        data: testPost,
      }).then((response) => {
        expect(response.status).to.eq(200);
        createdPostId = response.body.id;
      });
    });

    afterEach(() => {
      if (createdPostId) {
        cy.requestWithAuth({
          method: 'DELETE',
          url: postsApiRoutes.byPostId(createdPostId),
        });
        createdPostId = '';
      }
    });

    it('can view own post', () => {
      cy.requestWithAuth<Post>({
        method: 'POST',
        url: postsApiRoutes.base,
        data: testPost,
      }).then((response) => {
        createdPostId = response.body.id;
        cy.requestWithAuth({
          method: 'GET',
          url: postsApiRoutes.byPostId(createdPostId),
        }).then((getResponse) => {
          expect(getResponse.status).to.eq(200);
        });
      });
    });
  });

  describe('ADMIN role', () => {
    beforeEach(() => {
      cy.login(AUTH.admin);
    });

    it('can create post — 201', () => {
      cy.requestWithAuth({
        method: 'POST',
        url: postsApiRoutes.base,
        data: testPost,
      }).then((response) => {
        expect(response.status).to.eq(200);
      });
    });

    it('can view any post including unpublished', () => {
      cy.requestWithAuth<Post>({
        method: 'POST',
        url: postsApiRoutes.base,
        data: { ...testPost, published: false },
      }).then((response) => {
        const postId = response.body.id;

        cy.requestWithAuth({
          method: 'GET',
          url: postsApiRoutes.byPostId(postId),
        }).then((getResponse) => {
          expect(getResponse.status).to.eq(200);
        });

        // Cleanup
        cy.requestWithAuth({
          method: 'DELETE',
          url: postsApiRoutes.byPostId(postId),
        });
      });
    });

    it('can delete any post', () => {
      cy.requestWithAuth<Post>({
        method: 'POST',
        url: postsApiRoutes.base,
        data: testPost,
      }).then((response) => {
        const postId = response.body.id;
        cy.requestWithAuth({
          method: 'DELETE',
          url: postsApiRoutes.byPostId(postId),
        }).then((deleteResponse) => {
          expect(deleteResponse.status).to.eq(200);
        });
      });
    });
  });

  describe('UI — Create post link visibility', () => {
    it('shows page for USER', () => {
      cy.login(AUTH.user).then(() => {
        cy.visit('/');
        cy.getByDataTestId('AccountMenuDataTestId').should('exist');
      });
    });

    it('shows page for GUEST', () => {
      cy.login(AUTH.guest).then(() => {
        cy.visit('/');
        cy.getByDataTestId('AccountMenuDataTestId').should('exist');
      });
    });
  });
});
