import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import PublicLayout from './components/layouts/PublicLayout';
import DoctorLayout from './components/layouts/DoctorLayout';
import AdminLayout from './components/layouts/AdminLayout';
import PatientLayout from './components/layouts/PatientLayout';
import ProtectedRoute from './router/ProtectedRoute';

import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import PatientProfile from './pages/patient/PatientProfile';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientAppointments from './pages/patient/PatientAppointments';
import PatientReviews from './pages/patient/PatientReviews';
import PatientAIAssistant from './pages/patient/PatientAIAssistant';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorProfile from './pages/doctor/DoctorProfile';
import DoctorAvailability from './pages/doctor/DoctorAvailability';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorsListing from './pages/public/DoctorsListing';
import DoctorDetails from './pages/public/DoctorDetails';

const AdminDashboard = () => <div className="text-center mt-20 text-3xl font-bold">Admin Dashboard</div>;

const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/doctors" element={<DoctorsListing />} />
            <Route path="/doctors/:id" element={<DoctorDetails />} />
          </Route>

          {/* Patient Routes */}
          <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
            <Route element={<PatientLayout />}>
              <Route path="/patient/dashboard" element={<PatientDashboard />} />
              <Route path="/patient/profile" element={<PatientProfile />} />
              <Route path="/patient/appointments" element={<PatientAppointments />} />
              <Route path="/patient/reviews" element={<PatientReviews />} />
              <Route path="/patient/assistant" element={<PatientAIAssistant />} />
            </Route>
          </Route>

          {/* Doctor Routes */}
          <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
            <Route element={<DoctorLayout />}>
              <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
              <Route path="/doctor/profile" element={<DoctorProfile />} />
              <Route path="/doctor/availability" element={<DoctorAvailability />} />
              <Route path="/doctor/appointments" element={<DoctorAppointments />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/doctors" element={<AdminDashboard />} />
            </Route>
          </Route>
        </Routes>
    </BrowserRouter>
  );
};

export default App;
