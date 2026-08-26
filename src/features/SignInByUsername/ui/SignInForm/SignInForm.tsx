import { useTranslation } from 'react-i18next';
import { ChangeEvent, memo, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { SignInByUsernameErrorCode } from '~/features/SignInByUsername';
import DynamicReducerProvider, {
  ReducersMap,
} from '~/shared/lib/components/DynamicReducerProvider';
import classNames from '~/shared/lib/classNames';

import { Input as InputDeprecated } from '~/shared/ui/deprecated/Input';
import { Input as InputRedesigned } from '~/shared/ui/redesigned/Input';
import { Text as TextDeprecated, TextTheme } from '~/shared/ui/deprecated/Text';
import { Text as TextRedesigned } from '~/shared/ui/redesigned/Text';
import {
  Button as ButtonDeprecated,
  ButtonTheme,
  ButtonRounded,
} from '~/shared/ui/deprecated/Button';
import { Button as ButtonRedesigned } from '~/shared/ui/redesigned/Button';

import {
  useSignInFormIsLoading,
  useSignInFormErrorCode,
  useSignInFormUsername,
  useSignInFormPassword,
  useSignInFormIsFailed,
} from '../../model/selectors';
import { signInReducer, useSignInActions } from '../../model/slices/signInSlice';
import { useSignInByUsername } from '../../model/services/signInByUsername';
import { getRouteProfile } from '~/shared/constants/appRoutes';
import { ToggleFeatures, useToggleFeatures } from '~/entities/User';
import cls from './SignInForm.module.scss';

const reducers: ReducersMap = {
  'sign-in_username': signInReducer,
};

export type SignInFormProps = {
  onSuccess: () => void;
} & PropsWithClassName;

const SignInForm = memo((props: SignInFormProps) => {
  const { className, onSuccess } = props;

  const { t } = useTranslation();

  const navigate = useNavigate();

  const username = useSignInFormUsername();
  const password = useSignInFormPassword();
  const isLoading = useSignInFormIsLoading();
  const isFailed = useSignInFormIsFailed();
  const errorCode = useSignInFormErrorCode();

  const { updateUsername, updatePassword } = useSignInActions();
  const signInByUsername = useSignInByUsername();

  const onSubmitHandler = useCallback(
    async (event: ChangeEvent<HTMLFormElement>) => {
      event.preventDefault();

      const result = await signInByUsername({ username, password });
      const isSuccess = result.meta.requestStatus === 'fulfilled';

      if (isSuccess) {
        const authorizedUser = result.payload.currentUser ?? null;

        if (!authorizedUser) {
          console.error('Authorized user is null');
          return;
        }

        const userId = authorizedUser.id;

        if (authorizedUser?.id) {
          navigate(getRouteProfile(userId));
        }

        onSuccess();
      }
    },
    [signInByUsername, username, password, onSuccess, navigate],
  );

  const onChangeUsername = useCallback(
    (newUsername: string) => {
      updateUsername(newUsername);
    },
    [updateUsername],
  );

  const onChangePassword = useCallback(
    (newPassword: string) => {
      updatePassword(newPassword);
    },
    [updatePassword],
  );

  const errorMessage = useMemo(() => {
    switch (errorCode) {
      case SignInByUsernameErrorCode.INCORRECT_DATA:
        return t('sign_in.failed', { defaultValue: "Can't sign-in with provided credentials!" });
      default:
        return '';
    }
  }, [errorCode, t]);

  const { Input } = useToggleFeatures({
    feature: 'redesign',
    on: () => ({
      Input: InputRedesigned,
    }),
    off: () => ({
      Input: InputDeprecated,
    }),
  });

  return (
    <DynamicReducerProvider reducers={reducers}>
      <form onSubmit={onSubmitHandler} className={classNames(cls.form, {}, [className])}>
        <h3 className={classNames(cls.title)}>
          {t('sign_in.form_title', { defaultValue: 'Sign in form' })}
        </h3>

        <Input
          name="username"
          onChange={onChangeUsername}
          value={username}
          disabled={isLoading}
          autoFocus={true}
        />

        <Input
          name="password"
          onChange={onChangePassword}
          value={password}
          disabled={isLoading}
          type="password"
        />

        {Boolean(isFailed && errorCode) && (
          <ToggleFeatures
            feature="redesign"
            on={<TextRedesigned variant="error" text={errorMessage} />}
            off={<TextDeprecated theme={TextTheme.ERROR} text={errorMessage} />}
          />
        )}

        <ToggleFeatures
          feature="redesign"
          on={
            <ButtonRedesigned variant="fill" disabled={isLoading}>
              {t('sign_in.action', { defaultValue: 'Sign in' })}
            </ButtonRedesigned>
          }
          off={
            <ButtonDeprecated
              rounded={ButtonRounded.M}
              theme={ButtonTheme.BG_INVERTED}
              disabled={isLoading}
            >
              {t('sign_in.action', { defaultValue: 'Sign in' })}
            </ButtonDeprecated>
          }
        />
      </form>
    </DynamicReducerProvider>
  );
});

export default SignInForm;
