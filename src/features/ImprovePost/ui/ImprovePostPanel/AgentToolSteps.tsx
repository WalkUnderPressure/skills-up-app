import { useTranslation } from 'react-i18next';
import DoneIcon from '~/shared/assets/icons/done.svg';
import { VStack } from '~/shared/ui/redesigned/Stack';
import { AgentToolStep } from '../../model/types/agentRunState';
import cls from './ImprovePostPanel.module.scss';

type AgentToolStepsProps = {
  steps: Array<AgentToolStep>;
};

const AgentToolSteps = ({ steps }: AgentToolStepsProps) => {
  const { t } = useTranslation('pages.posts.edit');

  const toolLabels = {
    getPost: t('agent_tool_read_post', { defaultValue: 'Read post' }),
    searchPosts: t('agent_tool_search_posts', {
      defaultValue: 'Search related posts',
    }),
    proposeEdit: t('agent_tool_prepare_edit', { defaultValue: 'Prepare proposed edits' }),
  };
  const statusLabels = {
    running: t('agent_tool_in_progress', { defaultValue: 'In progress' }),
    done: t('agent_tool_completed', { defaultValue: 'Completed' }),
    failed: t('agent_tool_failed', { defaultValue: 'Failed' }),
  };

  return (
    <VStack gap="8" fullW>
      <h3>{t('agent_tool_steps', { defaultValue: 'Steps' })}</h3>
      <ul className={cls['tool-list']} aria-live="polite">
        {steps.map((step) => (
          <li
            key={step.callId}
            className={cls['tool-step']}
            aria-label={`${toolLabels[step.name]}: ${statusLabels[step.status]}`}
          >
            <span className={`${cls['tool-status']} ${cls[step.status]}`} aria-hidden="true">
              {step.status === 'done' ? (
                <DoneIcon />
              ) : step.status === 'running' ? (
                <span className={cls['running-indicator']} />
              ) : (
                <span className={cls['failed-indicator']}>!</span>
              )}
            </span>
            <span>{toolLabels[step.name]}</span>
            <span className={cls['tool-status-label']}>{statusLabels[step.status]}</span>
          </li>
        ))}
      </ul>
    </VStack>
  );
};

export default AgentToolSteps;
