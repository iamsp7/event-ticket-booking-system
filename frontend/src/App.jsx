// import { useEffect, useState } from "react";
// import api from "./api/axios";

// function App() {
//   const [status, setStatus] = useState("Connecting...");

//   useEffect(() => {
//     api.get("/health")
//       .then(() => setStatus("Backend connected successfully!"))
//       .catch(() => setStatus("Backend connection failed!"));
//   }, []);

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
//       <h1 className="text-2xl font-bold">{status}</h1>
//     </div>
//   );
// }

// export default App;

import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import MyBookings from "./pages/MyBookings";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Public Routes */}

      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Shared Authenticated Routes */}

      <Route
        path="/events"
        element={
          <ProtectedRoute allowedRoles={["USER", "ADMIN"]}>
            <Events />
          </ProtectedRoute>
        }
      />

      <Route
        path="/events/:id"
        element={
          <ProtectedRoute allowedRoles={["USER", "ADMIN"]}>
            <EventDetails />
          </ProtectedRoute>
        }
      />

      {/* User Routes */}

      <Route
        path="/my-bookings"
        element={
          <ProtectedRoute allowedRoles={["USER"]}>
            <MyBookings />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback Route */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;