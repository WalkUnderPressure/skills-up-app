import { z } from 'zod';

export const RunRequest = z.object({
  postId: z.string().min(1),
  instruction: z.string().max(500).optional(),
  mockScenario: z.enum(['success', 'error', 'slow']).optional(),
});

export const ToolName = z.enum(['getPost', 'searchPosts', 'proposeEdit']);

export const CurrentMeta = z.object({
  title: z.string(),
  tags: z.array(z.string()),
});

export const ProposedMeta = z.object({
  title: z.string().min(1).max(120),
  tags: z.array(z.string().min(1).max(30)).max(5),
});

export const ErrorCode = z.enum([
  'BAD_REQUEST',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'RATE_LIMITED',
  'STEP_LIMIT',
  'TIMEOUT',
  'PROVIDER_ERROR',
  'INVALID_OUTPUT',
]);

export const ApiError = z.object({
  code: ErrorCode,
  message: z.string(),
});

export const AgentEvent = z.discriminatedUnion('type', [
  z.object({ type: z.literal('start'), runId: z.string() }),
  z.object({ type: z.literal('text'), delta: z.string() }),
  z.object({
    type: z.literal('tool'),
    callId: z.string(),
    name: ToolName,
    status: z.enum(['running', 'done', 'failed']),
  }),
  z.object({
    type: z.literal('approval'),
    proposalId: z.string(),
    postId: z.string(),
    before: CurrentMeta,
    after: ProposedMeta,
  }),
  z.object({
    type: z.literal('error'),
    code: ErrorCode,
    message: z.string(),
    retryable: z.boolean(),
  }),
  z.object({ type: z.literal('done') }),
]);

export type RunRequest = z.infer<typeof RunRequest>;
export type ApiError = z.infer<typeof ApiError>;
export type AgentEvent = z.infer<typeof AgentEvent>;
