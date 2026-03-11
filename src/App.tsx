import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MyBookings from './pages/MyBookings';
import Packages from './pages/Packages';
import PackageDetail from './pages/PackageDetail';
import BookingPage from './pages/BookingPage';
import ManageVehiclePrices from './pages/ManageVehiclePrices';
import ManagePackages from './pages/ManagePackages';
import ManageBoardingPoints from './pages/ManageBoardingPoints';
import ManageMealPlans from './pages/ManageMealPlans';
import BookingDetail from './pages/BookingDetail';
import './styles/global.css';

// Layout component to wrap all routes
const Layout = () => (
  <div className="app">
    <Navbar />
    <main className="main-content">
      <Outlet />
    </main>
    <ToastContainer position="top-right" autoClose={3000} />
    <footer style={{ padding: '2rem 0', backgroundColor: '#e2e8f0', color: 'var(--text-muted)', textAlign: 'center', marginTop: '4rem' }}>
      <div className="container">
        <p>© 2026 YatraGenie Travel ERP. All rights reserved.</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>Powered by Azure & React | Version 1.0.1</p>
      </div>
    </footer>
  </div>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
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
        element: <BookingPage />,
      },
      {
        path: "/my-bookings",
        element: <MyBookings />,
      },
      {
        path: "/booking-detail/:id",
        element: <BookingDetail />,
      },
      {
        path: "/admin/vehicle-prices",
        element: <ManageVehiclePrices />,
      },
      {
        path: "/admin/packages",
        element: <ManagePackages />,
      },
      {
        path: "/admin/boarding-points",
        element: <ManageBoardingPoints />,
      },
      {
        path: "/admin/meal-plans",
        element: <ManageMealPlans />,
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
