import { agentRunReducer, initialAgentRunState } from './agentRunReducer';

describe('agentRunReducer', () => {
  it('moves through running and awaiting approval', () => {
    const running = agentRunReducer(initialAgentRunState, { type: 'RUN_STARTED' });
    const withText = agentRunReducer(running, {
      type: 'EVENT',
      event: { type: 'text', delta: 'Reviewing post' },
    });
    const awaiting = agentRunReducer(withText, {
      type: 'EVENT',
      event: {
        type: 'approval',
        proposalId: 'proposal-1',
        postId: 'post-1',
        before: { title: 'Old', tags: ['science'] },
        after: { title: 'New', tags: ['science', 'ai'] },
      },
    });

    expect(running.status).toBe('running');
    expect(withText.streamedText).toBe('Reviewing post');
    expect(awaiting.status).toBe('awaiting approval');
  });

  it('handles completion and cancellation', () => {
    const running = agentRunReducer(initialAgentRunState, { type: 'RUN_STARTED' });
    const completed = agentRunReducer(running, {
      type: 'EVENT',
      event: { type: 'done' },
    });
    const cancelled = agentRunReducer(running, { type: 'CANCELLED' });

    expect(completed.status).toBe('completed');
    expect(cancelled.status).toBe('cancelled');
  });

  it('keeps the proposal visible when the stream completes', () => {
    const running = agentRunReducer(initialAgentRunState, { type: 'RUN_STARTED' });
    const awaitingApproval = agentRunReducer(running, {
      type: 'EVENT',
      event: {
        type: 'approval',
        proposalId: 'proposal-1',
        postId: 'post-1',
        before: { title: 'Old', tags: ['science'] },
        after: { title: 'New', tags: ['science', 'ai'] },
      },
    });
    const completed = agentRunReducer(awaitingApproval, {
      type: 'EVENT',
      event: { type: 'done' },
    });

    expect(completed.status).toBe('awaiting approval');
    expect(completed.approval?.proposalId).toBe('proposal-1');
  });
});
