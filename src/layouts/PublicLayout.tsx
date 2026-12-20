import { Outlet } from 'react-router-dom';
import { DemoBanner } from '@/components/layout/DemoBanner';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicHeader } from '@/components/layout/PublicHeader';

export function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <DemoBanner />
      <PublicHeader />
      <main id="contenu" className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
