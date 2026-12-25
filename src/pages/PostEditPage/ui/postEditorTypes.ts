import { Post } from '~/entities/Post';

export type PostDraft = Pick<Post, 'title' | 'subtitle' | 'img' | 'tags' | 'blocks' | 'published'>;
export type DraftErrors = Partial<Record<'title' | 'subtitle' | 'blocks', string>>;
