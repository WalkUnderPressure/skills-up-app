import { FormEvent, memo, useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Post, postsApiRoutes } from '~/entities/Post';
import { usePermission } from '~/shared/lib/permissions/usePermission';
import { Button } from '~/shared/ui/redesigned/Button';
import { Card } from '~/shared/ui/redesigned/Card';
import { VStack } from '~/shared/ui/redesigned/Stack';
import { Text } from '~/shared/ui/redesigned/Text';
import { Page } from '~/widgets/Page';
import $api from '~/shared/api/api';
import { getRouteBlog, getRoutePost } from '~/shared/constants/appRoutes';
import classNames from '~/shared/lib/classNames';
import PostEditorForm from './PostEditorForm';
import { ImprovePostPanel } from '~/features/ImprovePost';
import { EMPTY_POST_DRAFT, getDraftErrors, toPostDraft } from './postEditorHelpers';
import { DraftErrors, PostDraft } from './postEditorTypes';
import cls from './PostEditPage.module.scss';

export type PostEditPageProps = PropsWithClassName;

const PostEditPage = (props: PostEditPageProps) => {
  const { className } = props;
  const { id: postId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('pages.posts.edit');
  const { t: tCommon } = useTranslation('common');
  const isEditMode = Boolean(postId);

  const [post, setPost] = useState<Post | null>(null);
  const [draft, setDraft] = useState<PostDraft>(EMPTY_POST_DRAFT);
  const [loadedPostId, setLoadedPostId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [formErrors, setFormErrors] = useState<DraftErrors>({});

  const canCreatePost = usePermission({ resource: 'posts', action: 'create' });
  const canEditPost = usePermission({
    resource: 'posts',
    action: 'update',
    data: post ?? undefined,
  });

  useEffect(() => {
    if (!postId) {
      setPost(null);
      setDraft(EMPTY_POST_DRAFT);
      setLoadedPostId(null);
      setIsLoading(false);
      setLoadError(undefined);
      setSaveError(undefined);
      setFormErrors({});
      return;
    }

    let isActive = true;
    setIsLoading(true);
    setLoadedPostId(null);
    setLoadError(undefined);
    setSaveError(undefined);
    setFormErrors({});

    const fetchPost = async () => {
      try {
        const response = await $api.get<Post>(postsApiRoutes.byPostId(postId));

        if (!response.data?.id) {
          throw new Error('The server returned an invalid post.');
        }

        if (isActive) {
          setPost(response.data);
          setDraft(toPostDraft(response.data));
          setLoadedPostId(postId);
        }
      } catch (error) {
        if (isActive) {
          setLoadError(error instanceof Error ? error.message : String(error));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchPost();

    return () => {
      isActive = false;
    };
  }, [postId]);

  const onCancel = useCallback(() => {
    navigate(postId ? getRoutePost(postId) : getRouteBlog());
  }, [navigate, postId]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = getDraftErrors(draft);
    setFormErrors(errors);
    setSaveError(undefined);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSaving(true);

    try {
      const response = postId
        ? await $api.patch<Post>(postsApiRoutes.byPostId(postId), draft)
        : await $api.post<Post>(postsApiRoutes.base, { ...draft, createdAt: Date.now() });

      if (!response.data?.id) {
        throw new Error('The server returned an invalid post.');
      }

      navigate(getRoutePost(response.data.id));
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsSaving(false);
    }
  };

  const pageTitle = isEditMode ? t('title_edit') : tCommon('create_post');
  const isRouteLoading =
    !loadError && (isLoading || (isEditMode ? loadedPostId !== postId : loadedPostId !== null));

  if (isRouteLoading) {
    return (
      <Page className={classNames(cls['editor-page'], {}, [className])}>
        <Card fullW className={cls['status-card']}>
          <p role="status">{t('loading_post')}</p>
        </Card>
      </Page>
    );
  }

  if (loadError) {
    return (
      <Page className={classNames(cls['editor-page'], {}, [className])}>
        <Card fullW className={cls['status-card']}>
          <VStack gap="16">
            <Text className={cls['page-title']} title={pageTitle} />
            <p role="alert" data-testid="post-load-error">
              {t('error_load_post')} {loadError}
            </p>
            <Button type="button" variant="outline" onClick={onCancel}>
              {tCommon('actions.cancel')}
            </Button>
          </VStack>
        </Card>
      </Page>
    );
  }

  if ((!isEditMode && !canCreatePost) || (isEditMode && (!post || !canEditPost))) {
    return (
      <Page className={classNames(cls['editor-page'], {}, [className])}>
        <Card fullW className={cls['status-card']}>
          <VStack gap="16">
            <Text className={cls['page-title']} title={pageTitle} />
            <p role="alert" data-testid="post-edit-forbidden">
              {t('error_edit_forbidden')}
            </p>
            <Button type="button" variant="outline" onClick={onCancel}>
              {tCommon('actions.cancel')}
            </Button>
          </VStack>
        </Card>
      </Page>
    );
  }

  return (
    <Page className={classNames(cls['editor-page'], {}, [className])}>
      <VStack gap="24" fullW>
        <Card fullW className={cls['editor-card']}>
          <header className={cls['editor-heading']}>
            <Text className={cls['page-title']} title={pageTitle} />
            <p>{t('description')}</p>
          </header>
          {isEditMode && post && (
            <ImprovePostPanel
              post={post}
              onAccepted={(post) => {
                setPost((currentPost) =>
                  currentPost
                    ? { ...currentPost, title: post.title, tags: post.tags }
                    : currentPost,
                );
                setDraft((currentDraft) => ({
                  ...currentDraft,
                  title: post.title,
                  tags: post.tags,
                }));
              }}
            />
          )}
          <PostEditorForm
            draft={draft}
            errors={formErrors}
            isSaving={isSaving}
            saveError={saveError}
            onCancel={onCancel}
            onChange={setDraft}
            onSubmit={onSubmit}
          />
        </Card>
      </VStack>
    </Page>
  );
};

export default memo(PostEditPage);
