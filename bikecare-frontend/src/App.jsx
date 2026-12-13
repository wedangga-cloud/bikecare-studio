import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/frontpages/HomePage';
import ServiceDetail from './pages/frontpages/ServiceDetail';
import LoginPage from './pages/frontpages/LoginPage';
import MyBookings from './pages/frontpages/MyBookings';
import AdminDashboard from './pages/adminpages/AdminDashboard';
import ServiceForm from './pages/adminpages/ServiceForm';

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services/:slug" element={<ServiceDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<LoginPage />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/services/create" element={<ServiceForm />} />
        <Route path="/admin/services/new" element={<ServiceForm />} />
        <Route path="/admin/services/edit/:id" element={<ServiceForm />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}