import { screen } from '@testing-library/react';
import { renderWithProviders } from '~/shared/config/tests/providers/renderWithProviders';
import { AgentToolStep } from '../../model/types/agentRunState';
import AgentToolSteps from './AgentToolSteps';

const steps: Array<AgentToolStep> = [
  { type: 'tool', callId: 'call-1', name: 'getPost', status: 'done' },
  { type: 'tool', callId: 'call-2', name: 'searchPosts', status: 'done' },
  { type: 'tool', callId: 'call-3', name: 'proposeEdit', status: 'running' },
];

describe('AgentToolSteps', () => {
  it('shows completed tasks as a checklist and labels the active step', () => {
    renderWithProviders(<AgentToolSteps steps={steps} />);

    expect(screen.getByText('Read post')).toBeInTheDocument();
    expect(screen.getByText('Search related posts')).toBeInTheDocument();
    expect(screen.getByText('Prepare proposed edits')).toBeInTheDocument();
    expect(screen.getAllByText('Completed')).toHaveLength(2);
    expect(screen.getByText('In progress')).toBeInTheDocument();
  });

  it('announces failed steps accessibly', () => {
    renderWithProviders(
      <AgentToolSteps
        steps={[{ type: 'tool', callId: 'call-1', name: 'getPost', status: 'failed' }]}
      />,
    );

    expect(screen.getByRole('listitem', { name: 'Read post: Failed' })).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });
});
