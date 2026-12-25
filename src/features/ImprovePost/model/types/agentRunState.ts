import { AgentEvent } from './agentContract';

export type AgentRunStatus =
  | 'idle'
  | 'running'
  | 'awaiting approval'
  | 'completed'
  | 'cancelled'
  | 'error';

export type AgentToolStep = Extract<AgentEvent, { type: 'tool' }>;

export type AgentApproval = Extract<AgentEvent, { type: 'approval' }>;

export type AgentRunError = {
  status?: number;
  code?: string;
  message: string;
  retryable: boolean;
  retryAfter?: string;
};

export type AgentRunState = {
  status: AgentRunStatus;
  runId?: string;
  streamedText: string;
  toolSteps: AgentToolStep[];
  approval?: AgentApproval;
  error?: AgentRunError;
};
