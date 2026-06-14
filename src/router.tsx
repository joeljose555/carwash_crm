import { createBrowserRouter, Navigate } from 'react-router-dom'
import { PublicRoute, ProtectedRoute, ModuleGuard } from '@/components/auth/RouteGuards'
import { AppShell } from '@/components/layout/AppShell'

// Auth pages
import { Login } from '@/pages/auth/Login'
import { ForgotPassword } from '@/pages/auth/ForgotPassword'
import { ResetPassword } from '@/pages/auth/ResetPassword'

// Protected pages
import { Dashboard } from '@/pages/Dashboard'
import { Customers } from '@/pages/Customers'
import { Staff } from '@/pages/Staff'
import { Payments } from '@/pages/Payments'
import { Reports } from '@/pages/Reports'
import { RoleManagement } from '@/pages/RoleManagement'
import { Settings } from '@/pages/Settings'

export const router = createBrowserRouter([
  // Public routes
  {
    element: <PublicRoute />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/forgot-password', element: <ForgotPassword /> },
      { path: '/reset-password', element: <ResetPassword /> },
    ],
  },

  // Protected routes with AppShell
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <Navigate to="/dashboard" replace /> },

          { element: <ModuleGuard module="dashboard" />, children: [{ path: '/dashboard', element: <Dashboard /> }] },
          { element: <ModuleGuard module="customers" />, children: [{ path: '/customers', element: <Customers /> }] },
          { element: <ModuleGuard module="staff" />, children: [{ path: '/staff', element: <Staff /> }] },
          { element: <ModuleGuard module="payments" />, children: [{ path: '/payments', element: <Payments /> }] },
          { element: <ModuleGuard module="reports" />, children: [{ path: '/reports', element: <Reports /> }] },
          { element: <ModuleGuard module="roles" />, children: [{ path: '/roles', element: <RoleManagement /> }] },
          { element: <ModuleGuard module="settings" />, children: [{ path: '/settings', element: <Settings /> }] },
        ],
      },
    ],
  },

  // Catch-all
  { path: '*', element: <Navigate to="/" replace /> },
])
