import { hasPermission, type AuthUser } from '.';
import type { UserRoles } from '~/entities/User';
import type { Post } from '~/entities/Post';

const userOneId = 'user-1';
const userTwoId = 'user-2';
const postOneId = 'post-1';

const makeUser = (roles: Array<UserRoles>): AuthUser => ({ id: userOneId, roles });

const makePost = (overrides: Partial<Post> = {}): Post => ({
  id: postOneId,
  title: 'test',
  subtitle: 'test',
  img: 'test.jpg',
  views: 0,
  createdAt: Date.now(),
  tags: [],
  blocks: [],
  userId: userOneId,
  published: true,
  ...overrides,
});

const guest = makeUser(['GUEST']);
const user = makeUser(['USER']);
const admin = makeUser(['ADMIN']);
const otherUser = makeUser(['USER']);
otherUser.id = userTwoId;

describe('hasPermission (frontend)', () => {
  describe('GUEST', () => {
    it('view published post is allowed', () => {
      expect(
        hasPermission({
          user: guest,
          resource: 'posts',
          action: 'view',
          data: makePost({ published: true }),
        }),
      ).toBe(true);
    });

    it('view unpublished post is denied', () => {
      expect(
        hasPermission({
          user: guest,
          resource: 'posts',
          action: 'view',
          data: makePost({ published: false }),
        }),
      ).toBe(false);
    });

    it('create is denied', () => {
      expect(hasPermission({ user: guest, resource: 'posts', action: 'create' })).toBe(false);
    });

    it('update own post is denied', () => {
      expect(
        hasPermission({
          user: guest,
          resource: 'posts',
          action: 'update',
          data: makePost({ userId: userOneId }),
        }),
      ).toBe(false);
    });

    it('delete is denied', () => {
      expect(
        hasPermission({ user: guest, resource: 'posts', action: 'delete', data: makePost() }),
      ).toBe(false);
    });
  });

  describe('USER', () => {
    it('view published post is allowed', () => {
      expect(
        hasPermission({
          user,
          resource: 'posts',
          action: 'view',
          data: makePost({ published: true }),
        }),
      ).toBe(true);
    });

    it('view own unpublished draft is allowed', () => {
      expect(
        hasPermission({
          user,
          resource: 'posts',
          action: 'view',
          data: makePost({ published: false, userId: userOneId }),
        }),
      ).toBe(true);
    });

    it('view other user unpublished draft is denied', () => {
      expect(
        hasPermission({
          user,
          resource: 'posts',
          action: 'view',
          data: makePost({ published: false, userId: userTwoId }),
        }),
      ).toBe(false);
    });

    it('create is allowed', () => {
      expect(hasPermission({ user, resource: 'posts', action: 'create' })).toBe(true);
    });

    it('update own post is allowed', () => {
      expect(
        hasPermission({
          user,
          resource: 'posts',
          action: 'update',
          data: makePost({ userId: userOneId }),
        }),
      ).toBe(true);
    });

    it('update other user post is denied', () => {
      expect(
        hasPermission({
          user,
          resource: 'posts',
          action: 'update',
          data: makePost({ userId: userTwoId }),
        }),
      ).toBe(false);
    });

    it('delete own post is allowed', () => {
      expect(
        hasPermission({
          user,
          resource: 'posts',
          action: 'delete',
          data: makePost({ userId: userOneId }),
        }),
      ).toBe(true);
    });

    it('delete other user post is denied', () => {
      expect(
        hasPermission({
          user,
          resource: 'posts',
          action: 'delete',
          data: makePost({ userId: userTwoId }),
        }),
      ).toBe(false);
    });
  });

  describe('ADMIN', () => {
    it('view any post is allowed', () => {
      expect(
        hasPermission({
          user: admin,
          resource: 'posts',
          action: 'view',
          data: makePost({ published: false, userId: userTwoId }),
        }),
      ).toBe(true);
    });

    it('create is allowed', () => {
      expect(hasPermission({ user: admin, resource: 'posts', action: 'create' })).toBe(true);
    });

    it('update any post is allowed', () => {
      expect(
        hasPermission({
          user: admin,
          resource: 'posts',
          action: 'update',
          data: makePost({ userId: userTwoId }),
        }),
      ).toBe(true);
    });

    it('delete any post is allowed', () => {
      expect(
        hasPermission({
          user: admin,
          resource: 'posts',
          action: 'delete',
          data: makePost({ userId: userTwoId }),
        }),
      ).toBe(true);
    });
  });

  describe('unauthenticated (resolves to GUEST)', () => {
    it('view published post is allowed', () => {
      expect(
        hasPermission({
          user: null,
          resource: 'posts',
          action: 'view',
          data: makePost({ published: true }),
        }),
      ).toBe(true);
    });

    it('view unpublished post is denied', () => {
      expect(
        hasPermission({
          user: null,
          resource: 'posts',
          action: 'view',
          data: makePost({ published: false }),
        }),
      ).toBe(false);
    });

    it('create is denied', () => {
      expect(hasPermission({ user: null, resource: 'posts', action: 'create' })).toBe(false);
    });

    it('update is denied', () => {
      expect(
        hasPermission({ user: null, resource: 'posts', action: 'update', data: makePost() }),
      ).toBe(false);
    });

    it('delete is denied', () => {
      expect(
        hasPermission({ user: null, resource: 'posts', action: 'delete', data: makePost() }),
      ).toBe(false);
    });
  });
});
