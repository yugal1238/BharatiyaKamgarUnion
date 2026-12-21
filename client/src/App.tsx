import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { Layout } from './components/Layout';
import { FounderWatermark } from './components/FounderWatermark';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public Pages (all 9 required routes)
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { LeadershipPage } from './pages/LeadershipPage';
import { ObjectivesPage } from './pages/ObjectivesPage';
import { WorkersRightsPage } from './pages/WorkersRightsPage';
import { MembershipPage } from './pages/MembershipPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { NewsPage } from './pages/NewsPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminMembershipsPage } from './pages/admin/AdminMembershipsPage';
import { AdminGrievancesPage } from './pages/admin/AdminGrievancesPage';
import { AdminNewsPage } from './pages/admin/AdminNewsPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminContactsPage } from './pages/admin/AdminContactsPage';
import { AdminPhotosPage } from './pages/admin/AdminPhotosPage';

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
        <FounderWatermark />
        <Routes>
          {/* Public Website Routes */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/leadership" element={<LeadershipPage />} />
            <Route path="/objectives" element={<ObjectivesPage />} />
            <Route path="/workers-rights" element={<WorkersRightsPage />} />
            <Route path="/membership" element={<MembershipPage />} />
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Admin Auth Route */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Admin Dashboard Routes with RBAC */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['super_admin', 'admin', 'editor']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route
              path="memberships"
              element={
                <ProtectedRoute roles={['super_admin', 'admin']}>
                  <AdminMembershipsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="grievances"
              element={
                <ProtectedRoute roles={['super_admin', 'admin']}>
                  <AdminGrievancesPage />
                </ProtectedRoute>
              }
            />
            <Route path="news" element={<AdminNewsPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="photos" element={<AdminPhotosPage />} />
            <Route
              path="contacts"
              element={
                <ProtectedRoute roles={['super_admin', 'admin']}>
                  <AdminContactsPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
