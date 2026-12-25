import { AgentEvent } from '../types/agentContract';
import { AgentRunError, AgentRunState, AgentToolStep } from '../types/agentRunState';

export const initialAgentRunState: AgentRunState = {
  status: 'idle',
  streamedText: '',
  toolSteps: [],
};

export type AgentRunAction =
  | { type: 'RESET' }
  | { type: 'RUN_STARTED' }
  | { type: 'EVENT'; event: AgentEvent }
  | { type: 'CANCELLED' }
  | { type: 'ERROR'; error: AgentRunError };

export const agentRunReducer = (state: AgentRunState, action: AgentRunAction): AgentRunState => {
  switch (action.type) {
    case 'RESET':
      return initialAgentRunState;
    case 'RUN_STARTED':
      return {
        status: 'running',
        streamedText: '',
        toolSteps: [],
        runId: undefined,
        approval: undefined,
        error: undefined,
      };
    case 'CANCELLED':
      return { ...state, status: 'cancelled', error: undefined };
    case 'ERROR':
      return { ...state, status: 'error', error: action.error };
    case 'EVENT': {
      const event = action.event;

      if (event.type === 'start') {
        return { ...state, status: 'running', runId: event.runId };
      }
      if (event.type === 'text') {
        return { ...state, streamedText: state.streamedText + event.delta };
      }
      if (event.type === 'tool') {
        const existingIndex = state.toolSteps.findIndex((step) => step.callId === event.callId);
        if (existingIndex === -1) {
          return { ...state, toolSteps: [...state.toolSteps, event] };
        }

        const toolSteps: AgentToolStep[] = [...state.toolSteps];
        toolSteps[existingIndex] = event;
        return { ...state, toolSteps };
      }
      if (event.type === 'approval') {
        return { ...state, status: 'awaiting approval', approval: event };
      }
      if (event.type === 'error') {
        return {
          ...state,
          status: 'error',
          error: {
            code: event.code,
            message: event.message,
            retryable: event.retryable,
          },
        };
      }
      return {
        ...state,
        status: state.approval ? 'awaiting approval' : 'completed',
      };
    }
  }
};
