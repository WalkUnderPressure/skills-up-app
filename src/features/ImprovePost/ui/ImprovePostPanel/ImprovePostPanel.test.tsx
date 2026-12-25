import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders } from '~/shared/config/tests/providers/renderWithProviders';
import { ImprovePostPanel } from './ImprovePostPanel';
import { postDetailsReducer } from '~/entities/Post/model/slices/postDetailsSlice';
import { Post } from '~/entities/Post';
import { AgentRunState } from '../../model/types/agentRunState';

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

const mockRun = {
  state: {
    status: 'idle',
    streamedText: '',
    toolSteps: [],
  } as AgentRunState,
  run: jest.fn(),
  retry: jest.fn(),
  cancel: jest.fn(),
  reset: jest.fn(),
};

jest.mock('../../model/hooks/useAgentRun', () => ({
  useAgentRun: () => mockRun,
}));

describe('ImprovePostPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRun.state = {
      status: 'idle',
      streamedText: '',
      toolSteps: [],
    };
  });

  it('does not show the button for GUEST', () => {
    renderWithProviders(<ImprovePostPanel post={post} />, {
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
    });

    expect(screen.queryByTestId('improve-post-open')).not.toBeInTheDocument();
  });

  it('does not show the button for a USER on another user post', () => {
    renderWithProviders(<ImprovePostPanel post={post} />, {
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
    });

    expect(screen.queryByTestId('improve-post-open')).not.toBeInTheDocument();
  });

  it('shows and starts the panel for an owner', () => {
    renderWithProviders(<ImprovePostPanel post={post} />, {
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
    });

    fireEvent.click(screen.getByTestId('improve-post-open'));
    fireEvent.click(screen.getByRole('button', { name: 'Start improvement' }));

    expect(mockRun.run).toHaveBeenCalledWith({
      postId: 'post-1',
      mockScenario: 'success',
    });
  });

  it('resets the current run when the mock scenario changes', () => {
    renderWithProviders(<ImprovePostPanel post={post} />, {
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
    });

    fireEvent.click(screen.getByTestId('improve-post-open'));
    fireEvent.change(screen.getByLabelText('Mock scenario'), { target: { value: 'error' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start improvement' }));

    expect(mockRun.reset).toHaveBeenCalled();
    expect(mockRun.run).toHaveBeenCalledWith({
      postId: 'post-1',
      mockScenario: 'error',
    });
  });

  it('shows no-change information and hides accept/reject actions', () => {
    mockRun.state = {
      status: 'awaiting approval',
      streamedText: '',
      toolSteps: [],
      approval: {
        type: 'approval',
        proposalId: 'proposal-1',
        postId: 'post-1',
        before: { title: 'Same title', tags: ['SCIENCE'] },
        after: { title: 'Same title', tags: ['SCIENCE'] },
      },
    };

    renderWithProviders(<ImprovePostPanel post={post} />, {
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
    });

    fireEvent.click(screen.getByTestId('improve-post-open'));

    expect(screen.getByTestId('nothing-to-update')).toHaveTextContent('Nothing to update.');
    expect(screen.queryByRole('button', { name: 'Accept' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reject' })).not.toBeInTheDocument();
  });
});
