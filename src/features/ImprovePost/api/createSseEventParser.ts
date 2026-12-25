import { AgentEvent } from '../model/types/agentContract';

export class InvalidAgentEventError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidAgentEventError';
  }
}

export const createSseEventParser = (
  onEvent: (event: AgentEvent) => void,
): { push: (chunk: Uint8Array) => void; finish: () => void } => {
  const decoder = new TextDecoder();
  let buffer = '';

  const processCompleteLines = (flush: boolean) => {
    let newlineIndex = buffer.indexOf('\n');

    while (newlineIndex !== -1) {
      const line = buffer.slice(0, newlineIndex).replace(/\r$/, '');
      buffer = buffer.slice(newlineIndex + 1);
      processLine(line);
      newlineIndex = buffer.indexOf('\n');
    }

    if (flush && buffer.trim()) {
      processLine(buffer.trim());
      buffer = '';
    }
  };

  const processLine = (line: string) => {
    if (!line || line.startsWith(':')) {
      return;
    }

    if (!line.startsWith('data:')) {
      throw new InvalidAgentEventError(`Unsupported SSE line: ${line}`);
    }

    const data = line.slice(5).trimStart();
    let parsed: unknown;

    try {
      parsed = JSON.parse(data);
    } catch {
      throw new InvalidAgentEventError('SSE event contains invalid JSON');
    }

    const result = AgentEvent.safeParse(parsed);
    if (!result.success) {
      throw new InvalidAgentEventError('SSE event does not match AgentEvent');
    }

    onEvent(result.data);
  };

  return {
    push(chunk) {
      buffer += decoder.decode(chunk, { stream: true });

      let delimiterIndex = buffer.indexOf('\n\n');
      while (delimiterIndex !== -1) {
        const frame = buffer.slice(0, delimiterIndex);
        buffer = buffer.slice(delimiterIndex + 2);

        for (const line of frame.split('\n')) {
          processLine(line.replace(/\r$/, ''));
        }
        delimiterIndex = buffer.indexOf('\n\n');
      }

      processCompleteLines(false);
    },
    finish() {
      buffer += decoder.decode();
      processCompleteLines(true);
      if (buffer.trim()) {
        throw new InvalidAgentEventError('SSE stream ended with an incomplete frame');
      }
    },
  };
};
