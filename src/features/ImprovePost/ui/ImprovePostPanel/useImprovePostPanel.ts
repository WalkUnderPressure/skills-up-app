import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  AgentApiError,
  acceptAgentProposal,
  rejectAgentProposal,
} from '../../api/agentStreamClient';
import { postRecommendationsActions } from '~/pages/PostPage/model/slices/postRecommendationsSlice';
import { postDetailsActions } from '~/entities/Post/model/slices/postDetailsSlice';
import { blogPageActions } from '~/pages/BlogPage/model/slices/blogPageSlice';
import { usePermission } from '~/shared/lib/permissions/usePermission';
import { useAppDispatch } from '~/app/providers/StoreProvider/api';
import { useAgentRun } from '../../model/hooks/useAgentRun';
import { Post, PostTagsKey } from '~/entities/Post';

export type MockScenario = 'success' | 'error' | 'slow';

type UseImprovePostPanelProps = {
  post: Post;
  onAccepted?: (post: { id: string; title: string; tags: Array<PostTagsKey> }) => void;
};

export const useImprovePostPanel = ({ post, onAccepted }: UseImprovePostPanelProps) => {
  const { t } = useTranslation('pages.posts.edit');
  const canImprove = usePermission({
    resource: 'posts',
    action: 'update',
    data: post ?? undefined,
  });
  const { state, run, retry, cancel, reset } = useAgentRun();
  const [isOpen, setIsOpen] = useState(false);
  const [mockScenario, setMockScenario] = useState<MockScenario>('success');
  const [resolutionError, setResolutionError] = useState('');
  const [isResolving, setIsResolving] = useState(false);
  const dispatch = useAppDispatch();

  const startRun = useCallback(() => {
    if (!post?.id) {
      return;
    }
    setResolutionError('');
    void run({
      postId: post.id,
      ...(mockScenario !== undefined && __IS_DEV__ ? { mockScenario } : {}),
    });
  }, [mockScenario, post?.id, run]);

  const handleAccept = useCallback(async () => {
    if (!state.approval || isResolving) {
      return;
    }
    setIsResolving(true);
    setResolutionError('');
    try {
      const response = await acceptAgentProposal(state.approval.proposalId);
      if (typeof response === 'object' && response !== null && 'post' in response) {
        const post = (
          response as {
            post?: { id?: string; title?: string; tags?: Array<PostTagsKey> };
          }
        ).post;

        if (
          typeof post?.id === 'string' &&
          typeof post.title === 'string' &&
          Array.isArray(post.tags) &&
          post.tags.every((tag) => typeof tag === 'string')
        ) {
          const updatedPost = {
            id: post.id,
            title: post.title,
            tags: post.tags,
          };
          dispatch(postDetailsActions.updatePostMeta(updatedPost));
          dispatch(blogPageActions.updatePostMeta(updatedPost));
          dispatch(postRecommendationsActions.updatePostMeta(updatedPost));
          onAccepted?.(updatedPost);
        }
      }
      reset();
    } catch (error) {
      if (error instanceof AgentApiError && error.status === 409) {
        setResolutionError(
          t('agent_conflict', {
            defaultValue: 'The post or proposal changed. Start a new run.',
          }),
        );
      } else if (error instanceof AgentApiError && error.status === 401) {
        setResolutionError(
          t('agent_accept_sign_in', {
            defaultValue: 'Please sign in before accepting this proposal.',
          }),
        );
      } else if (error instanceof AgentApiError && error.status === 403) {
        setResolutionError(
          t('agent_accept_forbidden', {
            defaultValue: 'You do not have permission to accept this proposal.',
          }),
        );
      } else {
        setResolutionError(
          error instanceof Error
            ? error.message
            : t('agent_accept_error', { defaultValue: 'Could not accept the proposal.' }),
        );
      }
    } finally {
      setIsResolving(false);
    }
  }, [dispatch, isResolving, onAccepted, reset, state.approval, t]);

  const handleReject = useCallback(async () => {
    if (!state.approval || isResolving) {
      return;
    }
    setIsResolving(true);
    setResolutionError('');
    try {
      await rejectAgentProposal(state.approval.proposalId);
      reset();
    } catch (error) {
      if (error instanceof AgentApiError && error.status === 409) {
        setResolutionError(
          t('agent_conflict', {
            defaultValue: 'The post or proposal changed. Start a new run.',
          }),
        );
      } else {
        setResolutionError(
          error instanceof Error
            ? error.message
            : t('agent_reject_error', { defaultValue: 'Could not reject the proposal.' }),
        );
      }
    } finally {
      setIsResolving(false);
    }
  }, [isResolving, reset, state.approval, t]);

  return {
    t,
    canImprove,
    state,
    run,
    retry,
    cancel,
    reset,
    isOpen,
    setIsOpen,
    mockScenario,
    setMockScenario,
    resolutionError,
    setResolutionError,
    isResolving,
    setIsResolving,
    startRun,
    handleAccept,
    handleReject,
  };
};
