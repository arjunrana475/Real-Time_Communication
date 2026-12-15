import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Login from "./pages/Login";
import VerifyOTP from "./pages/VerifyOTP";
import Home from "./pages/Home";
import Onboarding from "./pages/Onboarding";
import Profile from "./pages/Profile";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import ProfileRoute from "./routes/ProfileRoute";

import { useAuthInitialization } from "./hooks/useAuthInitialization";
import { useAuthStore } from "./stores/auth.store";

function App() {
  useAuthInitialization();

  const isInitializing = useAuthStore(
    state => state.isInitializing
  );

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#0b141a] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-gray-700 border-t-[#25d366] rounded-full animate-spin" />

        <p className="text-gray-400">
          Restoring your session...
        </p>
      </div>
    );
  }

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#202c33",
            color: "#ffffff"
          }
        }}
      />

      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>

          <Route path="/onboarding" element={<Onboarding />} />

          {/* Profile Completed Routes */}
          <Route element={<ProfileRoute />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/home" element={<Home />} />
          </Route>

        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

export default App;