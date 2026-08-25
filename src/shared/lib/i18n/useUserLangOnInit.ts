import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useUserSettings } from '~/entities/User';

function useUserLangOnInit() {
  const { i18n } = useTranslation();

  const applyUserLanguage = useCallback(
    (newUserLang?: string) => {
      if (!newUserLang) {
        return;
      }

      const supported = i18n.options.supportedLngs as string[];
      if (!supported.includes(newUserLang)) {
        return;
      }

      if (i18n.language !== newUserLang) {
        i18n.changeLanguage(newUserLang);
      }
    },
    [i18n],
  );

  const userLang = useUserSettings().lang;
  const [isLangInitialized, setIsLangInitialized] = useState(false);

  useEffect(() => {
    if (userLang && !isLangInitialized) {
      applyUserLanguage(userLang);
      setIsLangInitialized(true);
    }
  }, [i18n, userLang, isLangInitialized, applyUserLanguage]);
}

export default useUserLangOnInit;
