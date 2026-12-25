import { screen } from '@testing-library/react';
import { AgentApproval } from '../../model/types/agentRunState';
import { renderWithProviders } from '~/shared/config/tests/providers/renderWithProviders';
import ProposalDiff from './ProposalDiff';

const createApproval = (
  tags: { before: Array<string>; after: Array<string> },
  titles = { before: 'Old title', after: 'New title' },
): AgentApproval => ({
  type: 'approval',
  proposalId: 'proposal-1',
  postId: 'post-1',
  before: { title: titles.before, tags: tags.before },
  after: { title: titles.after, tags: tags.after },
});

describe('ProposalDiff', () => {
  it('explains when tags are unchanged', () => {
    renderWithProviders(
      <ProposalDiff approval={createApproval({ before: ['science'], after: ['science'] })} />,
    );

    const unchangedNotice = screen.getByTestId('tags-unchanged');
    expect(unchangedNotice).toHaveTextContent('Tags are unchanged.');
    expect(screen.getByText('#science')).toBeInTheDocument();
    const proposedColumn = screen
      .getByRole('heading', { name: 'Proposed' })
      .closest('.diff-column');
    const currentColumn = screen.getByRole('heading', { name: 'Current' }).closest('.diff-column');

    expect(proposedColumn).toContainElement(unchangedNotice);
    expect(currentColumn).not.toContainElement(unchangedNotice);
  });

  it('shows an unchanged title notice in Proposed', () => {
    renderWithProviders(
      <ProposalDiff
        approval={createApproval(
          { before: ['science'], after: ['science'] },
          { before: 'Same title', after: 'Same title' },
        )}
      />,
    );

    expect(screen.getByText('Same title')).toBeInTheDocument();
    expect(screen.getByTestId('title-unchanged')).toHaveTextContent('Title is unchanged.');
    expect(screen.getByTestId('tags-unchanged')).toHaveTextContent('Tags are unchanged.');
  });

  it('marks removed and added title and tag values', () => {
    renderWithProviders(
      <ProposalDiff
        approval={createApproval({ before: ['science', 'old'], after: ['science', 'new'] })}
      />,
    );

    expect(screen.getByText('Old title').closest('p')).toHaveClass('removed');
    expect(screen.getByText('New title').closest('p')).toHaveClass('added');
    expect(screen.getByLabelText('Removed tag #old')).toBeInTheDocument();
    expect(screen.getByLabelText('Added tag #new')).toBeInTheDocument();
  });
});
