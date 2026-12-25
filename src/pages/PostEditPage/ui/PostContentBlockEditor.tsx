import { useTranslation } from 'react-i18next';

import {
  PostBlock,
  PostBlockType,
  PostCodeBlock,
  PostImageBlock,
  PostTextBlock,
} from '~/entities/Post/model/types/Post';
import { Button } from '~/shared/ui/redesigned/Button';
import { HStack, VStack } from '~/shared/ui/redesigned/Stack';
import cls from './PostEditPage.module.scss';

type PostContentBlockEditorProps = {
  block: PostBlock;
  index: number;
  onChange: (block: PostBlock) => void;
  onRemove: () => void;
};

const PostContentBlockEditor = ({
  block,
  index,
  onChange,
  onRemove,
}: PostContentBlockEditorProps) => {
  const { t } = useTranslation('pages.posts.edit');

  return (
    <section className={cls.block}>
      <HStack align="center" justify="between" fullW>
        <h2>{t('content_block', { number: index + 1 })}</h2>
        <Button
          type="button"
          variant="clear"
          className={cls['remove-block']}
          onClick={onRemove}
          aria-label={t('remove_content_block', { number: index + 1 })}
        >
          {t('remove')}
        </Button>
      </HStack>

      {block.type === PostBlockType.TEXT && (
        <TextBlockFields block={block} onChange={(updatedBlock) => onChange(updatedBlock)} />
      )}
      {block.type === PostBlockType.CODE && (
        <CodeBlockFields block={block} onChange={(updatedBlock) => onChange(updatedBlock)} />
      )}
      {block.type === PostBlockType.IMAGE && (
        <ImageBlockFields block={block} onChange={(updatedBlock) => onChange(updatedBlock)} />
      )}
    </section>
  );
};

type TextBlockFieldsProps = {
  block: PostTextBlock;
  onChange: (block: PostTextBlock) => void;
};

const TextBlockFields = ({ block, onChange }: TextBlockFieldsProps) => {
  const { t } = useTranslation('pages.posts.edit');

  return (
    <VStack gap="16" fullW>
      <label className={cls.field}>
        <span>{t('field_section_title')}</span>
        <input
          value={block.title ?? ''}
          onChange={(event) => onChange({ ...block, title: event.target.value })}
        />
      </label>
      <label className={cls.field}>
        <span>{t('field_paragraphs')}</span>
        <textarea
          value={block.paragraphs.join('\n\n')}
          onChange={(event) =>
            onChange({
              ...block,
              paragraphs: event.target.value.split(/\n\s*\n/),
            })
          }
          rows={6}
        />
      </label>
    </VStack>
  );
};

type CodeBlockFieldsProps = {
  block: PostCodeBlock;
  onChange: (block: PostCodeBlock) => void;
};

const CodeBlockFields = ({ block, onChange }: CodeBlockFieldsProps) => {
  const { t } = useTranslation('pages.posts.edit');

  return (
    <label className={cls.field}>
      <span>{t('field_code')}</span>
      <textarea
        value={block.code}
        onChange={(event) => onChange({ ...block, code: event.target.value })}
        rows={8}
        spellCheck={false}
      />
    </label>
  );
};

type ImageBlockFieldsProps = {
  block: PostImageBlock;
  onChange: (block: PostImageBlock) => void;
};

const ImageBlockFields = ({ block, onChange }: ImageBlockFieldsProps) => {
  const { t } = useTranslation('pages.posts.edit');

  return (
    <VStack gap="16" fullW>
      <label className={cls.field}>
        <span>{t('field_image_url')}</span>
        <input
          value={block.src}
          onChange={(event) => onChange({ ...block, src: event.target.value })}
        />
      </label>
      <label className={cls.field}>
        <span>{t('field_image_description')}</span>
        <input
          value={block.title}
          onChange={(event) => onChange({ ...block, title: event.target.value })}
        />
      </label>
    </VStack>
  );
};

export default PostContentBlockEditor;
