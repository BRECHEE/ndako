import { Route, Routes } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleGuard } from './RoleGuard';

// Pages publiques
import { HomePage } from '@/pages/public/HomePage';
import { PropertiesPage } from '@/pages/public/PropertiesPage';
import { PropertyDetailPage } from '@/pages/public/PropertyDetailPage';
import { NeighborhoodsPage } from '@/pages/public/NeighborhoodsPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { PrivacyPolicyPage } from '@/pages/public/PrivacyPolicyPage';
import { CookiePolicyPage } from '@/pages/public/CookiePolicyPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

// Pages d'authentification (simulation de démonstration)
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';

// Espace locataire
import { AccountDashboardPage } from '@/pages/user/AccountDashboardPage';
import { FavoritesPage } from '@/pages/user/FavoritesPage';
import { VisitsPage } from '@/pages/user/VisitsPage';
import { ProfilePage } from '@/pages/user/ProfilePage';

// Espace agent
import { AgentDashboardPage } from '@/pages/agent/AgentDashboardPage';
import { AgentPropertiesPage } from '@/pages/agent/AgentPropertiesPage';
import { PropertyCreatePage } from '@/pages/agent/PropertyCreatePage';
import { PropertyEditPage } from '@/pages/agent/PropertyEditPage';
import { AgentVisitsPage } from '@/pages/agent/AgentVisitsPage';

// Espace administrateur
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminPropertiesPage } from '@/pages/admin/AdminPropertiesPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminNeighborhoodsPage } from '@/pages/admin/AdminNeighborhoodsPage';
import { AdminActivityPage } from '@/pages/admin/AdminActivityPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';

/**
 * Déclaration centralisée des routes :
 *  - public / AuthLayout / PublicLayout ;
 *  - espaces protégés (ProtectedRoute) puis contrôlés par rôle (RoleGuard)
 *    partageant la coquille DashboardLayout.
 */
export function AppRoutes() {
  return (
    <Routes>
      {/* ----------------------------- Public ----------------------------- */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/properties/:id" element={<PropertyDetailPage />} />
        <Route path="/neighborhoods" element={<NeighborhoodsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/cookies" element={<CookiePolicyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* ----------------------- Authentification ------------------------- */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* ------------------------- Espaces privés ------------------------- */}
      <Route element={<ProtectedRoute />}>
        {/* Locataire */}
        <Route element={<RoleGuard allowed={['user']} />}>
          <Route path="/account" element={<DashboardLayout />}>
            <Route index element={<AccountDashboardPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="visits" element={<VisitsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Agent */}
        <Route element={<RoleGuard allowed={['agent']} />}>
          <Route path="/agent" element={<DashboardLayout />}>
            <Route index element={<AgentDashboardPage />} />
            <Route path="properties" element={<AgentPropertiesPage />} />
            <Route path="properties/new" element={<PropertyCreatePage />} />
            <Route path="properties/:id/edit" element={<PropertyEditPage />} />
            <Route path="visits" element={<AgentVisitsPage />} />
          </Route>
        </Route>

        {/* Administrateur */}
        <Route element={<RoleGuard allowed={['admin']} />}>
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="properties" element={<AdminPropertiesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="neighborhoods" element={<AdminNeighborhoodsPage />} />
            <Route path="activity" element={<AdminActivityPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
