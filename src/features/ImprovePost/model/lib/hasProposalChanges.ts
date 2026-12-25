type PostMeta = {
  title: string;
  tags: Array<string>;
};

export const hasProposalChanges = (before: PostMeta, after: PostMeta): boolean => {
  if (before.title !== after.title || before.tags.length !== after.tags.length) {
    return true;
  }

  return before.tags.some((tag) => !after.tags.includes(tag));
};
