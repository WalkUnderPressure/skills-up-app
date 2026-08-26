import { Skeleton } from '~/shared/ui/redesigned/Skeleton';
import { MainLayout } from '~/shared/layouts/MainLayout';

const AppPageLoader = () => {
  return (
    <main className="app-redesigned">
      <MainLayout
        sidebar={<Skeleton height="100%" width={192} />}
        content={<Skeleton height="100%" width="100%" />}
        header={<Skeleton height={32} width={74} />}
      />
    </main>
  );
};

export default AppPageLoader;
