import { memo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import classNames from '~/shared/lib/classNames';

import cls from './BlogPageGreeting.module.scss';
import { useUpdateUserData, useUserJsonSettings } from '~/entities/User';
import { Modal, useModalState } from '~/shared/ui/redesigned/Modal';
import { Text } from '~/shared/ui/redesigned/Text';

type BlogPageGreetingProps = PropsWithClassName;

const BlogPageGreeting = memo((props: BlogPageGreetingProps) => {
  const { className } = props;

  const { t } = useTranslation();

  const { isOpen, openModal, closeModal } = useModalState();

  const { blogFirstVisit = false } = useUserJsonSettings();
  const updateUserData = useUpdateUserData();

  useEffect(() => {
    if (!blogFirstVisit) {
      openModal();

      updateUserData({
        jsonSettings: {
          blogFirstVisit: true,
        },
      });
    }
  }, [blogFirstVisit, closeModal, openModal, updateUserData]);

  return (
    <Modal isOpen={isOpen} lazy onClose={closeModal}>
      <div className={classNames(cls['blog-page-greeting'], {}, [className])}>
        <Text
          title={t('blog.greeting', { defaultValue: 'Welcome to the blog!' })}
          text={t('blog.greeting_description', {
            defaultValue:
              'Here you can find the latest posts. Use filters and search to find what you are looking for.',
          })}
          variant="normal"
        />
      </div>
    </Modal>
  );
});

export default BlogPageGreeting;
