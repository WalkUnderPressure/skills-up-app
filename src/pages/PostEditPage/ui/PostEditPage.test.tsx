import { AxiosResponse } from 'axios';
import userEvent from '@testing-library/user-event';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router-dom';

import { Post, postsApiRoutes } from '~/entities/Post';
import { PostBlockType } from '~/entities/Post/model/types/Post';
import $api from '~/shared/api/api';
import { renderWithProviders } from '~/shared/config/tests/providers/renderWithProviders';
import { ProvidersOptions } from '~/shared/config/tests/providers/TestProvidersWrapper';
import PostEditPage from './PostEditPage';

const existingPost: Post = {
  id: 'post-1',
  userId: 'owner-1',
  title: 'Existing post',
  subtitle: 'A short description',
  img: '/cover.png',
  views: 27,
  createdAt: 1_700_000_000_000,
  tags: ['IT'],
  published: true,
  blocks: [
    {
      id: 'text-1',
      type: PostBlockType.TEXT,
      title: 'Intro',
      paragraphs: ['Existing content'],
    },
    {
      id: 'code-1',
      type: PostBlockType.CODE,
      code: 'const answer = 42;',
    },
    {
      id: 'image-1',
      type: PostBlockType.IMAGE,
      src: '/inline.png',
      title: 'Inline image',
    },
  ],
};

const createOptions = (userId = 'owner-1'): ProvidersOptions => ({
  translations: {
    resources: [
      {
        ns: 'common',
        resources: {
          create_post: 'Create post',
          'actions.cancel': 'Cancel',
        },
      },
      {
        ns: 'pages.posts.edit',
        resources: {
          title_edit: 'Edit post',
          error_load_post: 'Could not load post.',
          error_edit_forbidden: 'You do not have permission to edit this post.',
          field_title: 'Title',
          agent_improve_post: 'Improve post',
          error_title_required: 'Enter a post title.',
          field_subtitle: 'Subtitle',
          error_subtitle_required: 'Enter a post subtitle.',
          error_blocks_required: 'Add at least one content block.',
          add_text_block: 'Add text block',
          save_post: 'Save post',
          field_paragraphs: 'Paragraphs (separate paragraphs with a blank line)',
          field_code: 'Code',
          field_image_url: 'Image URL',
          field_image_description: 'Image description',
        },
      },
    ],
  },
  store: {
    initialState: {
      user: {
        authData: { id: userId, roles: ['USER'] },
      },
    },
  },
});

const LocationDisplay = () => {
  const { pathname } = useLocation();

  return <span data-testid="current-path">{pathname}</span>;
};

const TestRoutes = () => (
  <>
    <Routes>
      <Route path="/posts/create" element={<PostEditPage />} />
      <Route path="/posts/:id/edit" element={<PostEditPage />} />
      <Route path="/posts/:id" element={<span data-testid="post-route" />} />
      <Route path="/blog" element={<span data-testid="blog-route" />} />
    </Routes>
    <LocationDisplay />
  </>
);

const mockResponse = <T,>(data: T) => ({ data }) as AxiosResponse<T>;

describe('PostEditPage', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('creates a post from the blank create route', async () => {
    const savedPost = { ...existingPost, id: 'post-created', userId: 'owner-1' };
    const postRequest = jest.spyOn($api, 'post').mockResolvedValue(mockResponse(savedPost));
    const user = userEvent.setup();
    const beforeSave = Date.now();

    renderWithProviders(<TestRoutes />, {
      ...createOptions(),
      router: { initialEntries: ['/posts/create'] },
    });

    expect(await screen.findByRole('heading', { name: 'Create post' })).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Improve post' })).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Title'), 'New post');
    await user.type(screen.getByLabelText('Subtitle'), 'New summary');
    await user.click(screen.getByRole('button', { name: 'Add text block' }));
    await user.type(
      screen.getByLabelText('Paragraphs (separate paragraphs with a blank line)'),
      'New content',
    );
    await user.click(screen.getByRole('button', { name: 'Save post' }));

    await waitFor(() => {
      expect(postRequest).toHaveBeenCalledWith(
        postsApiRoutes.base,
        expect.objectContaining({
          title: 'New post',
          subtitle: 'New summary',
          createdAt: expect.any(Number),
          blocks: [{ id: 'new-block-1', type: PostBlockType.TEXT, paragraphs: ['New content'] }],
        }),
      );
      const createdPost = postRequest.mock.calls[0][1] as Post;
      expect(createdPost.createdAt).toBeGreaterThanOrEqual(beforeSave);
      expect(createdPost.createdAt).toBeLessThanOrEqual(Date.now());
      expect(screen.getByTestId('current-path')).toHaveTextContent('/posts/post-created');
    });
  });

  test('loads and updates an existing post without sending server-managed fields', async () => {
    const updatedPost = { ...existingPost, title: 'Updated post' };
    const getRequest = jest.spyOn($api, 'get').mockResolvedValue(mockResponse(existingPost));
    const patchRequest = jest.spyOn($api, 'patch').mockResolvedValue(mockResponse(updatedPost));
    const user = userEvent.setup();

    renderWithProviders(<TestRoutes />, {
      ...createOptions(),
      router: { initialEntries: ['/posts/post-1/edit'] },
    });

    expect(await screen.findByRole('heading', { name: 'Edit post' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Improve post' })).toBeInTheDocument();
    expect(getRequest).toHaveBeenCalledWith(postsApiRoutes.byPostId('post-1'));
    expect(screen.getByLabelText('Title')).toHaveValue(existingPost.title);
    expect(screen.getByLabelText('Paragraphs (separate paragraphs with a blank line)')).toHaveValue(
      'Existing content',
    );
    expect(screen.getByLabelText('Code')).toHaveValue('const answer = 42;');
    expect(screen.getByLabelText('Image URL')).toHaveValue('/inline.png');
    expect(screen.getByLabelText('Image description')).toHaveValue('Inline image');

    await user.clear(screen.getByLabelText('Title'));
    await user.type(screen.getByLabelText('Title'), 'Updated post');
    await user.click(screen.getByRole('button', { name: 'Save post' }));

    await waitFor(() => {
      expect(patchRequest).toHaveBeenCalledWith(
        postsApiRoutes.byPostId('post-1'),
        expect.objectContaining({ title: 'Updated post', blocks: existingPost.blocks }),
      );
      expect(patchRequest.mock.calls[0][1]).not.toHaveProperty('id');
      expect(patchRequest.mock.calls[0][1]).not.toHaveProperty('userId');
      expect(patchRequest.mock.calls[0][1]).not.toHaveProperty('views');
      expect(screen.getByTestId('current-path')).toHaveTextContent('/posts/post-1');
    });
  });

  test('prevents submitting incomplete posts', async () => {
    const postRequest = jest.spyOn($api, 'post');
    const user = userEvent.setup();

    renderWithProviders(<TestRoutes />, {
      ...createOptions(),
      router: { initialEntries: ['/posts/create'] },
    });

    await user.click(await screen.findByRole('button', { name: 'Save post' }));

    expect(screen.getByText('Enter a post title.')).toBeInTheDocument();
    expect(screen.getByText('Enter a post subtitle.')).toBeInTheDocument();
    expect(screen.getByText('Add at least one content block.')).toBeInTheDocument();
    expect(postRequest).not.toHaveBeenCalled();
  });

  test('shows a save error and keeps the editor open', async () => {
    jest.spyOn($api, 'post').mockRejectedValue(new Error('Network unavailable'));
    const user = userEvent.setup();

    renderWithProviders(<TestRoutes />, {
      ...createOptions(),
      router: { initialEntries: ['/posts/create'] },
    });

    await user.type(await screen.findByLabelText('Title'), 'New post');
    await user.type(screen.getByLabelText('Subtitle'), 'New summary');
    await user.click(screen.getByRole('button', { name: 'Add text block' }));
    fireEvent.change(screen.getByLabelText('Paragraphs (separate paragraphs with a blank line)'), {
      target: { value: 'New content' },
    });
    await user.click(screen.getByRole('button', { name: 'Save post' }));

    expect(await screen.findByTestId('post-save-error')).toHaveTextContent('Network unavailable');
    expect(screen.getByTestId('current-path')).toHaveTextContent('/posts/create');
  });

  test('does not allow a user to edit someone else’s post', async () => {
    jest.spyOn($api, 'get').mockResolvedValue(mockResponse(existingPost));

    renderWithProviders(<TestRoutes />, {
      ...createOptions('another-user'),
      router: { initialEntries: ['/posts/post-1/edit'] },
    });

    expect(await screen.findByTestId('post-edit-forbidden')).toBeInTheDocument();
    expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
  });

  test('shows a load error when the post request fails', async () => {
    jest.spyOn($api, 'get').mockRejectedValue(new Error('Request failed'));

    renderWithProviders(<TestRoutes />, {
      ...createOptions(),
      router: { initialEntries: ['/posts/post-1/edit'] },
    });

    expect(await screen.findByTestId('post-load-error')).toHaveTextContent('Request failed');
  });
});
