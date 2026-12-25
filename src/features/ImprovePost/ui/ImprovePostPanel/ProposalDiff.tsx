import { useTranslation } from 'react-i18next';
import { AgentApproval } from '../../model/types/agentRunState';
import { VStack } from '~/shared/ui/redesigned/Stack';
import cls from './ImprovePostPanel.module.scss';

type ProposalDiffProps = {
  approval: AgentApproval;
};

const ProposalDiff = ({ approval }: ProposalDiffProps) => {
  const { t } = useTranslation('pages.posts.edit');
  const { before, after } = approval;
  const titleChanged = before.title !== after.title;
  const tagsChanged =
    before.tags.length !== after.tags.length ||
    before.tags.some((tag) => !after.tags.includes(tag));

  return (
    <div
      className={cls.diff}
      aria-label={t('agent_comparison', { defaultValue: 'Proposal comparison' })}
    >
      <VStack gap="8" className={cls['diff-column']}>
        <h4>{t('agent_current', { defaultValue: 'Current' })}</h4>
        <p className={titleChanged ? cls.removed : undefined}>
          {titleChanged && (
            <span className={cls['change-label']}>
              {t('agent_removed', { defaultValue: 'Removed' })}:{' '}
            </span>
          )}
          {before.title}
        </p>
        <p>
          {before.tags.map((tag) => (
            <span
              key={tag}
              className={tagsChanged && !after.tags.includes(tag) ? cls.removed : undefined}
              aria-label={
                tagsChanged && !after.tags.includes(tag) ? `Removed tag #${tag}` : `#${tag}`
              }
            >
              {`#${tag} `}
            </span>
          ))}
        </p>
      </VStack>
      <VStack gap="8" className={cls['diff-column']}>
        <h4>{t('agent_proposed', { defaultValue: 'Proposed' })}</h4>
        {titleChanged ? (
          <p className={cls.added}>
            <span className={cls['change-label']}>
              {t('agent_added', { defaultValue: 'Added' })}:{' '}
            </span>
            {after.title}
          </p>
        ) : (
          <p className={cls['unchanged-info']} data-testid="title-unchanged">
            {t('agent_title_unchanged', { defaultValue: 'Title is unchanged.' })}
          </p>
        )}
        {!tagsChanged ? (
          <p className={cls['unchanged-info']} data-testid="tags-unchanged">
            {t('agent_tags_unchanged', { defaultValue: 'Tags are unchanged.' })}
          </p>
        ) : (
          <p>
            {after.tags.map((tag) => (
              <span
                key={tag}
                className={!before.tags.includes(tag) ? cls.added : undefined}
                aria-label={!before.tags.includes(tag) ? `Added tag #${tag}` : `#${tag}`}
              >
                {`#${tag} `}
              </span>
            ))}
          </p>
        )}
      </VStack>
    </div>
  );
};

export default ProposalDiff;
