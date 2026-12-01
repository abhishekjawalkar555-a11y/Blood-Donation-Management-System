import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import About from "../pages/About";
import Login from "../pages/Login";
import Register from "../pages/Register";

import ProtectedRoute from "./ProtectedRoutes";

import DonorDashboard from "../dasboards/donor/DonorDashboard";
import RecipientDashboard from "../dasboards/recipient/RecipientDasboard";

import AdminDashboard from "../dasboards/admin/AdminDashboard";
import ManageDonors from "../dasboards/Admin/ManageDonors";
import ManageRecipients from "../dasboards/admin/manageRecipients";
import ManageBloodRequests from "../dasboards/admin/ManageBloodRequests";
import ManageBloodBanks from "../dasboards/admin/ManageBloodBanks";
import ManageBloodStock from "../dasboards/admin/ManageBloodStock";
import ManageDonations from "../dasboards/admin/ManageDonations";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/donor/dashboard"
        element={
          <ProtectedRoute allowedRole="donor">
            <DonorDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recipient/dashboard"
        element={
          <ProtectedRoute allowedRole="recipient">
            <RecipientDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/donors"
        element={
          <ProtectedRoute allowedRole="admin">
            <ManageDonors />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/recipients"
        element={
          <ProtectedRoute allowedRole="admin">
            <ManageRecipients />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/blood-requests"
        element={
          <ProtectedRoute allowedRole="admin">
            <ManageBloodRequests />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/blood-banks"
        element={
          <ProtectedRoute allowedRole="admin">
            <ManageBloodBanks />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/blood-stock"
        element={
          <ProtectedRoute allowedRole="admin">
            <ManageBloodStock />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/donations"
        element={
          <ProtectedRoute allowedRole="admin">
            <ManageDonations />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default AppRoutes;
