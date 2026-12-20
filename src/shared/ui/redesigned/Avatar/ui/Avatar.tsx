import { Skeleton } from '~/shared/ui/redesigned/Skeleton';
import { AppImage } from '~/shared/ui/redesigned/AppImage';
import classNames from '~/shared/lib/classNames';
import cls from './Avatar.module.scss';

import AvatarLetters from '~/shared/ui/redesigned/Avatar/ui/AvatarLetters';

export type AvatarSize = 'xxs' | 'xs' | 's' | 'm' | 'l' | 'xl';

type AvatarProps = {
  size?: AvatarSize;
  src: string;
  alt?: string;
  username?: string;
} & PropsWithClassName &
  PropsWithDataTestId;

const Avatar = (props: AvatarProps) => {
  const { src, alt, className, size = 'm', username = '', 'data-testid': dataTestId } = props;

  const avatarWithSizeClass = classNames(cls.avatar, {}, [cls[size]]);

  const Fallback = <Skeleton withSize={false} variant="circle" className={avatarWithSizeClass} />;

  const ErrorFallback = <AvatarLetters username={username} size={size} />;

  return (
    <AppImage
      Fallback={Fallback}
      ErrorFallback={ErrorFallback}
      src={src}
      alt={alt}
      data-testid={dataTestId}
      className={classNames(avatarWithSizeClass, {}, [className])}
    />
  );
};

export default Avatar;
