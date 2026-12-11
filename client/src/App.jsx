import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import HomePage from './pages/public/HomePage';
import PropertiesPage from './pages/public/PropertiesPage';
import PropertyDetailsPage from './pages/public/PropertyDetailsPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import CustomerProfile from './pages/customer/CustomerProfile';
import CustomerFavorites from './pages/customer/CustomerFavorites';
import CustomerBookings from './pages/customer/CustomerBookings';
import CustomerEnquiries from './pages/customer/CustomerEnquiries';

import OwnerOverview from './pages/owner/OwnerOverview';
import AddProperty from './pages/owner/AddProperty';
import ManageProperties from './pages/owner/ManageProperties';
import OwnerEnquiries from './pages/owner/OwnerEnquiries';

import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminUsers from './pages/admin/AdminUsers';
import AdminApprovals from './pages/admin/AdminApprovals';
import AdminReports from './pages/admin/AdminReports';

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading EstateHub...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin/analytics" replace />;
    if (user.role === 'owner') return <Navigate to="/owner/overview" replace />;
    return <Navigate to="/customer/profile" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Website */}
        <Route path="/" element={<HomePage />} />
        <Route
          path="/properties"
          element={
            <ProtectedRoute>
              <PropertiesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/properties/:id"
          element={
            <ProtectedRoute>
              <PropertyDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Customer Dashboard */}
        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute allowedRoles={['customer', 'owner', 'admin']}>
              <CustomerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/favorites"
          element={
            <ProtectedRoute allowedRoles={['customer', 'owner', 'admin']}>
              <CustomerFavorites />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/bookings"
          element={
            <ProtectedRoute allowedRoles={['customer', 'owner', 'admin']}>
              <CustomerBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/enquiries"
          element={
            <ProtectedRoute allowedRoles={['customer', 'owner', 'admin']}>
              <CustomerEnquiries />
            </ProtectedRoute>
          }
        />

        {/* Owner Dashboard */}
        <Route
          path="/owner/overview"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <OwnerOverview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/add-property"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <AddProperty />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/manage-properties"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <ManageProperties />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/enquiries"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <OwnerEnquiries />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/approvals"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminApprovals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminReports />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
