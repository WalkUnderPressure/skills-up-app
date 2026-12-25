import { FormEventHandler, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { PostBlock, PostBlockType } from '~/entities/Post/model/types/Post';
import { Button } from '~/shared/ui/redesigned/Button';
import { HStack } from '~/shared/ui/redesigned/Stack';
import PostContentBlockEditor from './PostContentBlockEditor';
import { TAG_OPTIONS } from './postEditorHelpers';
import { DraftErrors, PostDraft } from './postEditorTypes';
import cls from './PostEditPage.module.scss';

type PostEditorFormProps = {
  draft: PostDraft;
  errors: DraftErrors;
  isSaving: boolean;
  saveError?: string;
  onCancel: () => void;
  onChange: (draft: PostDraft) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
};

const PostEditorForm = ({
  draft,
  errors,
  isSaving,
  saveError,
  onCancel,
  onChange,
  onSubmit,
}: PostEditorFormProps) => {
  const { t } = useTranslation('pages.posts.edit');
  const { t: tCommon } = useTranslation('common');
  const nextBlockId = useRef(0);

  const updateDraft = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) => {
    onChange({ ...draft, [key]: value });
  };

  const updateBlock = (blockId: string, nextBlock: PostBlock) => {
    updateDraft(
      'blocks',
      draft.blocks.map((block) => (block.id === blockId ? nextBlock : block)),
    );
  };

  const addBlock = (type: PostBlockType) => {
    let id: string;
    do {
      nextBlockId.current += 1;
      id = `new-block-${nextBlockId.current}`;
    } while (draft.blocks.some((block) => block.id === id));

    const block: PostBlock =
      type === PostBlockType.TEXT
        ? { id, type, paragraphs: [''] }
        : type === PostBlockType.CODE
          ? { id, type, code: '' }
          : { id, type, src: '', title: '' };

    updateDraft('blocks', [...draft.blocks, block]);
  };

  const removeBlock = (blockId: string) => {
    updateDraft(
      'blocks',
      draft.blocks.filter((block) => block.id !== blockId),
    );
  };

  return (
    <form className={cls['editor-form']} onSubmit={onSubmit} noValidate>
      <label className={cls.field}>
        <span>{t('field_title')}</span>
        <input
          name="title"
          value={draft.title}
          onChange={(event) => updateDraft('title', event.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'title-error' : undefined}
          required
        />
        {errors.title && (
          <span className={cls['field-error']} id="title-error">
            {t(errors.title)}
          </span>
        )}
      </label>

      <label className={cls.field}>
        <span>{t('field_subtitle')}</span>
        <textarea
          name="subtitle"
          value={draft.subtitle}
          onChange={(event) => updateDraft('subtitle', event.target.value)}
          aria-invalid={Boolean(errors.subtitle)}
          aria-describedby={errors.subtitle ? 'subtitle-error' : undefined}
          rows={3}
          required
        />
        {errors.subtitle && (
          <span className={cls['field-error']} id="subtitle-error">
            {t(errors.subtitle)}
          </span>
        )}
      </label>

      <label className={cls.field}>
        <span>{t('field_cover_image')}</span>
        <input
          name="img"
          value={draft.img}
          onChange={(event) => updateDraft('img', event.target.value)}
          type="text"
        />
      </label>

      <fieldset className={cls.tags}>
        <legend>{t('field_tags')}</legend>
        <HStack gap="16" wrap="wrap">
          {TAG_OPTIONS.map((tag) => (
            <label key={tag} className={cls['tag-option']} data-selected={draft.tags.includes(tag)}>
              <input
                type="checkbox"
                checked={draft.tags.includes(tag)}
                onChange={(event) => {
                  const tags = event.target.checked
                    ? [...draft.tags, tag]
                    : draft.tags.filter((currentTag) => currentTag !== tag);
                  updateDraft('tags', tags);
                }}
              />
              #{t(`tag_${tag.toLowerCase()}`)}
            </label>
          ))}
        </HStack>
      </fieldset>

      <fieldset className={cls.blocks}>
        <legend>{t('field_content')}</legend>
        {draft.blocks.map((block, index) => (
          <PostContentBlockEditor
            key={block.id}
            block={block}
            index={index}
            onChange={(nextBlock) => updateBlock(block.id, nextBlock)}
            onRemove={() => removeBlock(block.id)}
          />
        ))}

        {errors.blocks && (
          <span className={cls['field-error']} role="alert">
            {t(errors.blocks)}
          </span>
        )}

        <HStack gap="8" wrap="wrap">
          <Button type="button" variant="outline" onClick={() => addBlock(PostBlockType.TEXT)}>
            <TextBlockIcon />
            {t('add_text_block')}
          </Button>
          <Button type="button" variant="outline" onClick={() => addBlock(PostBlockType.CODE)}>
            <CodeBlockIcon />
            {t('add_code_block')}
          </Button>
          <Button type="button" variant="outline" onClick={() => addBlock(PostBlockType.IMAGE)}>
            <ImageBlockIcon />
            {t('add_image_block')}
          </Button>
        </HStack>
      </fieldset>

      {saveError && (
        <p role="alert" data-testid="post-save-error" className={cls['field-error']}>
          {t('error_save_post')} {saveError}
        </p>
      )}

      <HStack gap="16" justify="end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          {tCommon('actions.cancel')}
        </Button>
        <Button type="submit" variant="fill" disabled={isSaving}>
          {isSaving ? t('saving_post') : t('save_post')}
        </Button>
      </HStack>
    </form>
  );
};

const TextBlockIcon = () => (
  <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 20 20" fill="none">
    <path
      d="M4 5h12M4 9h12M4 13h8M4 17h6"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

const CodeBlockIcon = () => (
  <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 20 20" fill="none">
    <path
      d="m7 5-5 5 5 5m6-10 5 5-5 5m-2-12-2 14"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ImageBlockIcon = () => (
  <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 20 20" fill="none">
    <rect x="2.5" y="3" width="15" height="14" rx="2" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="7" cy="7.5" r="1.4" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="m4 15 4-4 2.5 2 2.5-3 3 5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default PostEditorForm;
