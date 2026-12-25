export const agentApiRoutes = {
  runs: '/api/agent/runs',
  acceptProposal: (proposalId: string) =>
    `/api/agent/proposals/${encodeURIComponent(proposalId)}/accept`,
  rejectProposal: (proposalId: string) =>
    `/api/agent/proposals/${encodeURIComponent(proposalId)}/reject`,
};
