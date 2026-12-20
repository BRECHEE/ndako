import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { DashboardHeader } from './DashboardHeader';
import { DashboardSidebar } from './DashboardSidebar';
import { DemoBanner } from './DemoBanner';

/**
 * Coquille commune aux trois espaces connectés :
 * barre latérale vert profond à gauche, en-tête translucide, contenu fluide.
 */
export function DashboardShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background">
      <DashboardSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-dvh flex-col lg:pl-72">
        <DemoBanner />
        <DashboardHeader onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-7xl animate-fade-in">
            <Outlet />
          </div>
        </main>

        <footer className="px-4 pb-6 text-center text-[0.72rem] text-ink/45 sm:px-6 lg:px-8">
          Ndako · Démonstration — authentification simulée, aucune sécurité réelle.
        </footer>
      </div>
    </div>
  );
}
