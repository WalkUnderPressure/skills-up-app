import { HStack } from '~/shared/ui/redesigned/Stack';
import { ScrollToTop } from '~/features/ScrollToTop';

const ScrollToolbar = () => {
  return (
    <HStack fullW={true} fullH={true} justify="center" align="center">
      <ScrollToTop />
    </HStack>
  );
};

export default ScrollToolbar;
