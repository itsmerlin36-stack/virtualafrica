import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

// Public
import Home from './pages/Home';
import About from './pages/About';
import Pricing from './pages/Pricing';
import Countries from './pages/Countries';
import Login from './pages/Login';
import Register from './pages/Register';

// Dashboard layout + pages
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/dashboard/Dashboard';
import BuyNumber from './pages/dashboard/BuyNumber';
import MyNumbers from './pages/dashboard/MyNumbers';
import SMS from './pages/dashboard/SMS';
import Wallet from './pages/dashboard/Wallet';
import API from './pages/dashboard/API';
import Support from './pages/dashboard/Support';
import Profile from './pages/dashboard/Profile';

// Admin layout + pages
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminNumbers from './pages/admin/AdminNumbers';
import AdminPayments from './pages/admin/AdminPayments';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/countries" element={<Countries />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Dashboard routes */}
          <Route
            path="/dashboard"
            element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}
          >
            <Route index element={<Dashboard />} />
            <Route path="buy-number" element={<BuyNumber />} />
            <Route path="numbers" element={<MyNumbers />} />
            <Route path="sms" element={<SMS />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="api" element={<API />} />
            <Route path="support" element={<Support />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Admin routes */}
          <Route
            path="/admin"
            element={<AdminRoute><AdminLayout /></AdminRoute>}
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="numbers" element={<AdminNumbers />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <SpeedInsights />
      </AuthProvider>
    </BrowserRouter>
  );
}
