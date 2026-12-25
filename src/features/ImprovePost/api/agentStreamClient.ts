import { agentApiRoutes } from './agentApiRoutes';
import { createSseEventParser, InvalidAgentEventError } from './createSseEventParser';
import { ApiError, AgentEvent, RunRequest } from '../model/types/agentContract';

export type AgentStreamCallbacks = {
  onEvent: (event: AgentEvent) => void;
  onEndWithoutTerminalEvent: () => void;
};

export class AgentApiError extends Error {
  readonly status: number;
  readonly data?: ApiError;
  readonly retryAfter?: string;

  constructor(status: number, message: string, data?: ApiError, retryAfter?: string) {
    super(message);
    this.name = 'AgentApiError';
    this.status = status;
    this.data = data;
    this.retryAfter = retryAfter;
  }
}

const apiUrl = (path: string) => `${String(__API_URL__).replace(/\/$/, '')}${path}`;

const parseApiError = async (response: Response): Promise<AgentApiError> => {
  let data: ApiError | undefined;

  try {
    const json: unknown = await response.json();
    const result = ApiError.safeParse(json);
    if (result.success) {
      data = result.data;
    }
  } catch {
    data = undefined;
  }

  return new AgentApiError(
    response.status,
    data?.message || `Request failed with status ${response.status}`,
    data,
    response.headers.get('Retry-After') ?? undefined,
  );
};

export const startAgentRun = async (
  request: RunRequest,
  callbacks: AgentStreamCallbacks,
  signal: AbortSignal,
): Promise<void> => {
  const validatedRequest = RunRequest.parse(request);
  const response = await fetch(apiUrl(agentApiRoutes.runs), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(validatedRequest),
    signal,
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  if (!response.body) {
    throw new InvalidAgentEventError('The agent stream has no response body');
  }

  const reader = response.body.getReader();
  let terminalEventSeen = false;
  const parser = createSseEventParser((event) => {
    if (event.type === 'done' || event.type === 'error') {
      terminalEventSeen = true;
    }
    callbacks.onEvent(event);
  });

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        parser.finish();
        break;
      }
      if (value) {
        parser.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  if (!terminalEventSeen) {
    callbacks.onEndWithoutTerminalEvent();
  }
};

export const acceptAgentProposal = async (
  proposalId: string,
  signal?: AbortSignal,
): Promise<unknown> => {
  const response = await fetch(apiUrl(agentApiRoutes.acceptProposal(proposalId)), {
    method: 'POST',
    credentials: 'include',
    signal,
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return response.json();
};

export const rejectAgentProposal = async (
  proposalId: string,
  signal?: AbortSignal,
): Promise<void> => {
  const response = await fetch(apiUrl(agentApiRoutes.rejectProposal(proposalId)), {
    method: 'POST',
    credentials: 'include',
    signal,
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }
};
