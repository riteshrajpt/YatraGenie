import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import PermissionGate from './components/PermissionGate';
import SiteMeta from './components/SiteMeta';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
const MyBookings = lazy(() => import('./pages/MyBookings'));
const Packages = lazy(() => import('./pages/Packages'));
const PackageDetail = lazy(() => import('./pages/PackageDetail'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const ManageVehiclePrices = lazy(() => import('./pages/ManageVehiclePrices'));
const ManagePackages = lazy(() => import('./pages/ManagePackages'));
const ManageBoardingPoints = lazy(() => import('./pages/ManageBoardingPoints'));
const AdminOperations = lazy(() => import('./pages/AdminOperations'));
const ContentPage = lazy(() => import('./pages/ContentPage'));
const PolicyManagement = lazy(() => import('./pages/PolicyManagement'));
const StaffManagement = lazy(() => import('./pages/StaffManagement'));
const AuditHistory = lazy(() => import('./pages/AuditHistory'));
const FinanceManagement = lazy(() => import('./pages/FinanceManagement'));
const AccountSecurity = lazy(() => import('./pages/AccountSecurity'));
const WebsiteContent = lazy(() => import('./pages/WebsiteContent'));
const SitePreview = lazy(() => import('./pages/SitePreview'));
const CatalogStudio = lazy(() => import('./pages/CatalogStudio'));
const CustomerHub = lazy(() => import('./pages/CustomerHub'));
const SupportManagement = lazy(() => import('./pages/SupportManagement'));
const Communications = lazy(() => import('./pages/Communications'));
const AccountRecovery = lazy(() => import('./pages/AccountRecovery'));
const TravelInquiries = lazy(() => import('./pages/TravelInquiries'));
const Reports = lazy(() => import('./pages/Reports'));
const FleetManagement = lazy(() => import('./pages/FleetManagement'));
const Partners = lazy(() => import('./pages/Partners'));
import './styles/global.css';
import './styles/travel.css';
import './styles/enterprise.css';

function ScrollToPage() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (!hash) { window.scrollTo({ top: 0 }); return; }
    // Route content can be lazy loaded; keep the hash target in view when it arrives.
    const target = document.getElementById(hash.slice(1));
    if (target) { target.scrollIntoView({ behavior }); return; }
    const observer = new MutationObserver(() => {
      const element = document.getElementById(hash.slice(1));
      if (element) { element.scrollIntoView({ behavior }); observer.disconnect(); }
    });
    observer.observe(document.getElementById('root')!, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, hash]);
  return null;
}

// Layout component to wrap all routes
const Layout = () => (
  <div className="app">
    <ScrollToPage />
    <SiteMeta />
    <Navbar />
    <main className="main-content">
      <Suspense fallback={<div className="yg-page-loader" role="status"><span className="yg-spinner" aria-hidden="true" />Loading…</div>}><Outlet /></Suspense>
    </main>
    <ToastContainer position="top-right" autoClose={3200} hideProgressBar newestOnTop theme="light" />
    <Footer />
  </div>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: '/account/partners', element: <ProtectedRoute><Partners /></ProtectedRoute> },
      { path: '/admin/partners', element: <ProtectedRoute><PermissionGate permission="partners.manage"><Partners staff /></PermissionGate></ProtectedRoute> },
      { path: '/admin/fleet', element: <ProtectedRoute><PermissionGate permission="fleet.manage"><FleetManagement /></PermissionGate></ProtectedRoute> },
      { path: '/admin/reports', element: <ProtectedRoute><PermissionGate permission="reports.read"><Reports /></PermissionGate></ProtectedRoute> },
      { path: '/account/inquiries', element: <ProtectedRoute><TravelInquiries /></ProtectedRoute> },
      { path: '/admin/crm', element: <ProtectedRoute><PermissionGate permission="crm.manage"><TravelInquiries staff /></PermissionGate></ProtectedRoute> },
      { path: '/account', element: <ProtectedRoute><CustomerHub /></ProtectedRoute> },
      { path: '/admin/support', element: <ProtectedRoute><PermissionGate permission="support.manage"><SupportManagement /></PermissionGate></ProtectedRoute> },
      { path: '/admin/notifications', element: <ProtectedRoute><PermissionGate permission="notifications.manage"><Communications /></PermissionGate></ProtectedRoute> },
      ...(['forgot-password', 'reset-password', 'request-verification', 'verify-email'] as const).map(mode => ({ path: '/' + mode, element: <AccountRecovery key={mode} mode={mode} /> })),
      { path: '/admin/catalog', element: <ProtectedRoute><PermissionGate permission="catalog.manage"><CatalogStudio /></PermissionGate></ProtectedRoute> },
      { path: '/admin/site/preview/:id', element: <ProtectedRoute><PermissionGate permission="content.manage"><SitePreview /></PermissionGate></ProtectedRoute> },
      { path: '/admin/site', element: <ProtectedRoute><PermissionGate permission="content.manage"><WebsiteContent /></PermissionGate></ProtectedRoute> },
      { path: '/account/security', element: <ProtectedRoute><AccountSecurity /></ProtectedRoute> },
      { path: '/admin/finance', element: <ProtectedRoute><PermissionGate permission="finance.read"><FinanceManagement /></PermissionGate></ProtectedRoute> },
      { path: '/admin/policies', element: <ProtectedRoute><PermissionGate permission="policies.read"><PolicyManagement /></PermissionGate></ProtectedRoute> },
      { path: '/admin/staff', element: <ProtectedRoute><PermissionGate permission="staff.manage"><StaffManagement /></PermissionGate></ProtectedRoute> },
      { path: '/admin/audit', element: <ProtectedRoute><PermissionGate permission="audit.read"><AuditHistory /></PermissionGate></ProtectedRoute> },
      { path: '/admin/operations', element: <ProtectedRoute admin><AdminOperations /></ProtectedRoute> },
      { path: '/pages/:slug', element: <ContentPage /> },
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <Signup />,
      },
      {
        path: "/packages",
        element: <Packages />,
      },
      {
        path: "/package/:id",
        element: <PackageDetail />,
      },
      {
        path: "/book/:type/:id",
        element: <ProtectedRoute><BookingPage /></ProtectedRoute>,
      },
      {
        path: "/my-bookings",
        element: <ProtectedRoute><MyBookings /></ProtectedRoute>,
      },
      {
        path: "/admin/vehicle-prices",
        element: <ProtectedRoute admin><ManageVehiclePrices /></ProtectedRoute>,
      },
      {
        path: "/admin/packages",
        element: <ProtectedRoute admin><ManagePackages /></ProtectedRoute>,
      },
      {
        path: "/admin/boarding-points",
        element: <ProtectedRoute admin><ManageBoardingPoints /></ProtectedRoute>,
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      }
    ],
  },
]);

const App: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default App;
