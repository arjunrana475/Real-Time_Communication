import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

import {
  FiMail,
  FiLock,
  FiMessageCircle,
  FiArrowRight,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

const server_url = "http://localhost:5000";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const signupMessage = location.state?.message;

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Handle login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const { data } = await axios.post(
        `${server_url}/api/auth/login`,
        {
          email: formData.email.trim(),
          password: formData.password,
        },
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        navigate("/chat", { replace: true });
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f2f5] px-4 py-10">

      {/* Background */}
      <div className="fixed top-0 left-0 w-full h-64 bg-[#075e54] -z-0" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">

        {/* Left Section */}
        <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-[#075e54] to-[#128c7e] p-12 text-white">

          <div>
            <div className="flex items-center gap-3">
              <div className="bg-white/15 p-3 rounded-xl">
                <FiMessageCircle size={28} />
              </div>

              <span className="text-2xl font-bold">
                ChatApp
              </span>
            </div>

            <div className="mt-24">
              <h1 className="text-4xl font-bold leading-tight">
                Welcome back!
                <br />
                We've missed you.
              </h1>

              <p className="mt-6 text-white/75 leading-7">
                Sign in to continue your conversations
                and stay connected with your friends
                and family.
              </p>
            </div>
          </div>

          <div className="text-sm text-white/70">
            Simple. Secure. Real-time.
          </div>
        </div>

        {/* Right Section */}
        <div className="p-7 sm:p-10 md:p-12">

          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-8 md:hidden text-[#075e54]">
            <FiMessageCircle size={27} />
            <span className="text-xl font-bold">
              ChatApp
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800">
              Welcome back
            </h2>

            <p className="text-gray-500 mt-2">
              Enter your credentials to access your account.
            </p>
          </div>

          {/* Signup Success Message */}
          {signupMessage && (
            <div className="mb-5 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm">
              {signupMessage}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>

              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none transition focus:bg-white focus:border-[#128c7e] focus:ring-4 focus:ring-[#128c7e]/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>

              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                  className="w-full pl-11 pr-12 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none transition focus:bg-white focus:border-[#128c7e] focus:ring-4 focus:ring-[#128c7e]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <FiEyeOff size={19} />
                  ) : (
                    <FiEye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#075e54] hover:bg-[#064e46] text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-[#075e54]/20 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Logging in...
                </>
              ) : (
                <>
                  Login
                  <FiArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          {/* Signup Navigation */}
          <p className="text-center text-sm text-gray-500 mt-8">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-[#075e54] hover:text-[#128c7e] transition"
            >
              Create Account
            </Link>
          </p>

          <p className="text-center text-xs text-gray-400 mt-8">
            Welcome to your conversations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
