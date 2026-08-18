import { memo, useCallback } from 'react';

import { MAIN_LAYOUT_CONTENT_ID } from '~/shared/layouts/MainLayout/constants';
import { SCROLL_TO_TOP_CLASS } from '~/features/ScrollToTop/constants';
import classNames from '~/shared/lib/classNames';

import CircleArrowUp from '~/shared/assets/icons/circle-arrow-up.svg';
import cls from './ScrollToTop.module.scss';

function findElementByClass(root: Element = document.body): Element | null {
  if (root.classList.contains(SCROLL_TO_TOP_CLASS)) {
    return root;
  }

  for (const child of root.children) {
    const found = findElementByClass(child);
    if (found) {
      return found;
    }
  }

  return null;
}

type ScrollToTopProps = PropsWithClassName;

const ScrollToTop = memo((props: ScrollToTopProps) => {
  const { className } = props;

  const scrollToTop = useCallback(() => {
    const mainLayoutContentDiv = document.getElementById(MAIN_LAYOUT_CONTENT_ID);

    if (mainLayoutContentDiv) {
      const scrollDiv = findElementByClass(mainLayoutContentDiv);

      scrollDiv?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className={classNames(cls['scroll-icon'], {}, [className])}>
      <CircleArrowUp width={32} height={32} fill="currentColor" onClick={scrollToTop} />
    </div>
  );
});

export default ScrollToTop;
