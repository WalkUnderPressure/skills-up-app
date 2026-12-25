import { useCallback, useEffect, useReducer, useRef } from 'react';
import { AgentApiError, startAgentRun } from '../../api/agentStreamClient';
import { AgentEvent, RunRequest } from '../types/agentContract';
import { agentRunReducer, initialAgentRunState } from './agentRunReducer';
import { AgentRunError } from '../types/agentRunState';
import { InvalidAgentEventError } from '../../api/createSseEventParser';

const terminalEvents = new Set<AgentEvent['type']>(['done', 'error']);

const errorFromException = (error: unknown): AgentRunError => {
  if (error instanceof AgentApiError) {
    return {
      status: error.status,
      code: error.data?.code,
      message: error.data?.message || error.message,
      retryable: error.status === 429 || error.status >= 500,
      retryAfter: error.retryAfter,
    };
  }

  if (error instanceof InvalidAgentEventError) {
    return {
      code: 'INVALID_OUTPUT',
      message: error.message,
      retryable: false,
    };
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return {
      message: 'The agent run was cancelled.',
      retryable: true,
    };
  }

  return {
    message: error instanceof Error ? error.message : 'The agent run failed.',
    retryable: true,
  };
};

export const useAgentRun = () => {
  const [state, dispatch] = useReducer(agentRunReducer, initialAgentRunState);
  const controllerRef = useRef<AbortController | null>(null);
  const lastRequestRef = useRef<RunRequest | null>(null);
  const terminalEventSeenRef = useRef(false);
  const startSeenRef = useRef(false);
  const runningRef = useRef(false);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    runningRef.current = false;
    terminalEventSeenRef.current = false;
    startSeenRef.current = false;
    dispatch({ type: 'RESET' });
  }, []);

  const cancel = useCallback(() => {
    if (!runningRef.current) {
      return;
    }
    controllerRef.current?.abort();
    controllerRef.current = null;
    runningRef.current = false;
    dispatch({ type: 'CANCELLED' });
  }, []);

  const run = useCallback(async (request: RunRequest) => {
    if (runningRef.current) {
      return;
    }

    const validated = RunRequest.parse(request);
    lastRequestRef.current = validated;
    runningRef.current = true;
    terminalEventSeenRef.current = false;
    startSeenRef.current = false;
    dispatch({ type: 'RUN_STARTED' });

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      await startAgentRun(
        validated,
        {
          onEvent(event) {
            if (event.type === 'start') {
              if (startSeenRef.current) {
                throw new InvalidAgentEventError(
                  'The agent stream received more than one start event',
                );
              }
              startSeenRef.current = true;
            } else if (!startSeenRef.current) {
              throw new InvalidAgentEventError('The agent stream sent an event before start');
            }

            if (terminalEventSeenRef.current) {
              throw new InvalidAgentEventError('The agent stream sent events after done or error');
            }

            dispatch({ type: 'EVENT', event });

            if (terminalEvents.has(event.type)) {
              terminalEventSeenRef.current = true;
            }
          },
          onEndWithoutTerminalEvent() {
            dispatch({
              type: 'ERROR',
              error: {
                code: 'INVALID_OUTPUT',
                message: 'The agent stream ended without a done or error event.',
                retryable: true,
              },
            });
          },
        },
        controller.signal,
      );
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }
      dispatch({ type: 'ERROR', error: errorFromException(error) });
    } finally {
      runningRef.current = false;
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    }
  }, []);

  const retry = useCallback(() => {
    if (lastRequestRef.current) {
      void run(lastRequestRef.current);
    }
  }, [run]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
      runningRef.current = false;
    };
  }, []);

  return { state, run, retry, cancel, reset };
};
