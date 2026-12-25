import { Post, PostTagsKey } from '~/entities/Post';
import { Button } from '~/shared/ui/redesigned/Button';
import { Card } from '~/shared/ui/redesigned/Card';
import { Text } from '~/shared/ui/redesigned/Text';
import { HStack, VStack } from '~/shared/ui/redesigned/Stack';
import cls from './ImprovePostPanel.module.scss';
import { useImprovePostPanel } from './useImprovePostPanel';
import type { MockScenario } from './useImprovePostPanel';
import { hasProposalChanges } from '../../model/lib/hasProposalChanges';
import ProposalDiff from './ProposalDiff';
import AgentToolSteps from './AgentToolSteps';

type ImprovePostPanelProps = {
  post: Post;
  onAccepted?: (post: { id: string; title: string; tags: Array<PostTagsKey> }) => void;
};

export const ImprovePostPanel = ({ post, onAccepted }: ImprovePostPanelProps) => {
  const {
    t,
    canImprove,
    state,
    isOpen,
    setIsOpen,
    mockScenario,
    setMockScenario,
    resolutionError,
    setResolutionError,
    isResolving,
    startRun,
    handleAccept,
    handleReject,
    cancel,
    retry,
    reset,
  } = useImprovePostPanel({ post, onAccepted });

  if (!canImprove) {
    return null;
  }

  return (
    <VStack gap="16" fullW>
      {!isOpen ? (
        <Button
          variant="outline"
          type="button"
          onClick={() => setIsOpen(true)}
          data-testid="improve-post-open"
        >
          {t('agent_improve_post', { defaultValue: 'Improve post' })}
        </Button>
      ) : (
        <Card fullW padding="p-24" className={cls.panel}>
          <VStack gap="16" fullW>
            <HStack justify="between" align="center" fullW>
              <Text
                title={t('agent_improve_post', { defaultValue: 'Improve post' })}
                asTitle="h2"
              />
              <Button
                variant="clear"
                type="button"
                onClick={() => {
                  cancel();
                  setIsOpen(false);
                }}
              >
                {t('agent_close', { defaultValue: 'Close' })}
              </Button>
            </HStack>

            {__IS_DEV__ && (
              <label className={cls['mock-selector']}>
                {t('agent_mock_scenario', { defaultValue: 'Mock scenario' })}
                <select
                  value={mockScenario}
                  disabled={isResolving}
                  onChange={(event) => {
                    const nextScenario = event.target.value as MockScenario;

                    if (nextScenario !== mockScenario) {
                      reset();
                      setResolutionError('');
                      setMockScenario(nextScenario);
                    }
                  }}
                >
                  <option value="success">
                    {t('agent_mock_success', { defaultValue: 'Success' })}
                  </option>
                  <option value="error">{t('agent_mock_error', { defaultValue: 'Error' })}</option>
                  <option value="slow">{t('agent_mock_slow', { defaultValue: 'Slow' })}</option>
                </select>
              </label>
            )}
            <div aria-live="polite">
              {state.status === 'idle' && (
                <Button variant="fill" type="button" onClick={startRun}>
                  {t('agent_start_improvement', { defaultValue: 'Start improvement' })}
                </Button>
              )}

              {state.status === 'running' && (
                <HStack gap="8" align="center">
                  <Text text={t('agent_working', { defaultValue: 'Agent is working...' })} />
                  <Button variant="outline" type="button" onClick={cancel}>
                    {t('agent_cancel', { defaultValue: 'Cancel' })}
                  </Button>
                </HStack>
              )}

              {state.status === 'cancelled' && (
                <HStack gap="8">
                  <Text text={t('agent_cancelled', { defaultValue: 'Run cancelled.' })} />
                  <Button variant="outline" type="button" onClick={retry}>
                    {t('agent_retry', { defaultValue: 'Retry' })}
                  </Button>
                </HStack>
              )}

              {state.status === 'error' && state.error && (
                <VStack gap="8" fullW>
                  <Text variant="error" text={state.error.message} />
                  {state.error.status === 401 && (
                    <Text
                      text={t('agent_sign_in_required', {
                        defaultValue: 'Sign in to use the agent.',
                      })}
                    />
                  )}
                  {state.error.status === 403 && (
                    <Text
                      text={t('agent_forbidden', { defaultValue: 'You do not have permission.' })}
                    />
                  )}
                  {state.error.status === 429 && (
                    <Text
                      text={
                        state.error.retryAfter
                          ? t('agent_rate_limited_retry_after', {
                              seconds: state.error.retryAfter,
                              defaultValue: `Rate limited. Retry after ${state.error.retryAfter} seconds.`,
                            })
                          : t('agent_rate_limited', {
                              defaultValue: 'Rate limited. Please retry later.',
                            })
                      }
                    />
                  )}
                  {state.error.retryable && (
                    <Button variant="outline" type="button" onClick={retry}>
                      {t('agent_retry', { defaultValue: 'Retry' })}
                    </Button>
                  )}
                </VStack>
              )}
            </div>

            {state.streamedText && (
              <Text text={state.streamedText} className={cls['streamed-text']} />
            )}

            {state.toolSteps.length > 0 && <AgentToolSteps steps={state.toolSteps} />}

            {state.status === 'awaiting approval' && state.approval && (
              <VStack gap="16" fullW>
                <Text
                  title={t('agent_proposed_changes', { defaultValue: 'Proposed changes' })}
                  asTitle="h3"
                />
                <ProposalDiff approval={state.approval} />
                {!hasProposalChanges(state.approval.before, state.approval.after) && (
                  <div data-testid="nothing-to-update">
                    <Text
                      text={t('agent_nothing_to_update', {
                        defaultValue:
                          'Nothing to update. The proposed title and tags are unchanged.',
                      })}
                    />
                  </div>
                )}
                {resolutionError && <Text variant="error" text={resolutionError} />}
                {hasProposalChanges(state.approval.before, state.approval.after) && (
                  <HStack gap="8" className={cls.actions}>
                    <Button
                      variant="fill"
                      type="button"
                      onClick={handleAccept}
                      disabled={isResolving}
                    >
                      {t('agent_accept', { defaultValue: 'Accept' })}
                    </Button>
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleReject}
                      disabled={isResolving}
                    >
                      {t('agent_reject', { defaultValue: 'Reject' })}
                    </Button>
                  </HStack>
                )}
              </VStack>
            )}

            {state.status === 'completed' && (
              <Text
                text={t('agent_completed_no_proposal', {
                  defaultValue: 'The agent completed without an approval proposal.',
                })}
              />
            )}
          </VStack>
        </Card>
      )}
    </VStack>
  );
};
