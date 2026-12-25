import { Post, PostTagsKey, PostTagsMap } from '~/entities/Post';
import { PostBlockType } from '~/entities/Post/model/types/Post';
import { PostDraft, DraftErrors } from './postEditorTypes';

export const EMPTY_POST_DRAFT: PostDraft = {
  title: '',
  subtitle: '',
  img: '',
  tags: [],
  blocks: [],
  published: true,
};

export const TAG_OPTIONS: Array<PostTagsKey> = [
  PostTagsMap.IT,
  PostTagsMap.SCIENCE,
  PostTagsMap.ECONOMICS,
  PostTagsMap.ART,
  PostTagsMap.TRAVEL,
];

export const getDraftErrors = (draft: PostDraft): DraftErrors => {
  const errors: DraftErrors = {};

  if (!draft.title.trim()) {
    errors.title = 'error_title_required';
  }

  if (!draft.subtitle.trim()) {
    errors.subtitle = 'error_subtitle_required';
  }

  if (draft.blocks.length === 0) {
    errors.blocks = 'error_blocks_required';
  } else if (
    draft.blocks.some((block) => {
      switch (block.type) {
        case PostBlockType.TEXT:
          return !block.paragraphs.some((paragraph) => paragraph.trim());
        case PostBlockType.CODE:
          return !block.code.trim();
        case PostBlockType.IMAGE:
          return !block.src.trim();
      }
    })
  ) {
    errors.blocks = 'error_blocks_incomplete';
  }

  return errors;
};

export const toPostDraft = (post: Post): PostDraft => ({
  title: post.title,
  subtitle: post.subtitle,
  img: post.img,
  tags: post.tags,
  blocks: post.blocks,
  published: post.published,
});
