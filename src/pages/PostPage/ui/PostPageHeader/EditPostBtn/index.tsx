import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button, ButtonRounded, ButtonSize, ButtonTheme } from '~/shared/ui/deprecated/Button';
import { usePermission } from '~/shared/lib/permissions/usePermission';
import { getRoutePostEdit } from '~/shared/constants/appRoutes';
import { usePostDetails } from '~/entities/Post';
import classNames from '~/shared/lib/classNames';
import cls from './EditPostBtn.module.scss';

import EditIcon from '~/shared/assets/icons/edit.svg';

type EditPostBtnProps = PropsWithClassName;

const EditPostBtn = (props: EditPostBtnProps) => {
  const { className } = props;

  const { t } = useTranslation();
  const navigate = useNavigate();

  const postData = usePostDetails();

  const canEditPost = usePermission({
    resource: 'posts',
    action: 'update',
    data: postData ?? undefined,
  });

  const onEditClick = useCallback(() => {
    let postEditUrl = '';

    if (postData?.id) {
      postEditUrl = getRoutePostEdit(postData.id);
    }

    if (postEditUrl) {
      navigate(postEditUrl);
    }
  }, [navigate, postData?.id]);

  return (
    <>
      {canEditPost && (
        <Button
          theme={ButtonTheme.BG_INVERTED}
          rounded={ButtonRounded.L}
          size={ButtonSize.L}
          className={classNames(cls['edit'], {}, [className])}
          onClick={onEditClick}
        >
          <EditIcon />

          {t('form.edit', { defaultValue: 'Edit' })}
        </Button>
      )}
    </>
  );
};

export default EditPostBtn;
