import { createSseEventParser, InvalidAgentEventError } from './createSseEventParser';

const encode = (value: string) => new TextEncoder().encode(value);

describe('createSseEventParser', () => {
  it('parses events split across chunks', () => {
    const events: Array<unknown> = [];
    const parser = createSseEventParser((event) => events.push(event));

    parser.push(encode('data: {"type":"sta'));
    parser.push(encode('rt","runId":"run-1"}\n\n'));
    parser.finish();

    expect(events).toEqual([{ type: 'start', runId: 'run-1' }]);
  });

  it('rejects invalid event payloads', () => {
    const parser = createSseEventParser(() => undefined);

    expect(() => parser.push(encode('data: {"type":"unknown"}\n\n'))).toThrow(
      InvalidAgentEventError,
    );
  });

  it('rejects invalid JSON', () => {
    const parser = createSseEventParser(() => undefined);

    expect(() => parser.push(encode('data: {bad json}\n\n'))).toThrow(InvalidAgentEventError);
  });
});
