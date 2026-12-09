import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import {
    FiUser,
    FiMail,
    FiLock,
    FiMessageCircle,
    FiArrowRight,
    FiEye,
    FiEyeOff,
    FiCheckCircle,
} from "react-icons/fi";

const server_url = "http://localhost:5000";

const Signup = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.name.trim().length === 0) {
            return setError("Please enter your name.");
        }

        if (formData.password.length < 6) {
            return setError("Password must be at least 6 characters.");
        }

        try {
            setLoading(true);

            const { data } = await axios.post(
                `${server_url}/api/auth/signup`,
                {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                },
                {
                    withCredentials: true,
                }
            );

            if (data.success) {
                navigate("/login", {
                    replace: true,
                    state: {
                        message: "Account created successfully! Please log in.",
                    },
                });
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

            {/* Background decoration */}
            <div className="fixed top-0 left-0 w-full h-64 bg-[#075e54] -z-0" />

            {/* Signup Card */}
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
                                Connect with people.
                                <br />
                                Anytime, anywhere.
                            </h1>

                            <p className="mt-6 text-white/75 leading-7">
                                Create your account and experience
                                seamless real-time communication with
                                your friends and family.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-white/70">
                        <FiCheckCircle />
                        Simple. Secure. Real-time.
                    </div>
                </div>

                {/* Right Section */}
                <div className="p-7 sm:p-10 md:p-12">

                    {/* Mobile Logo */}
                    <div className="flex items-center gap-2 mb-8 md:hidden text-[#075e54]">
                        <FiMessageCircle size={27} />
                        <span className="text-xl font-bold">ChatApp</span>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-gray-800">
                            Create account
                        </h2>

                        <p className="text-gray-500 mt-2">
                            Get started by creating your free account.
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Signup Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-semibold text-gray-700 mb-2"
                            >
                                Full Name
                            </label>

                            <div className="relative">
                                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    autoComplete="name"
                                    required
                                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none transition focus:bg-white focus:border-[#128c7e] focus:ring-4 focus:ring-[#128c7e]/10"
                                />
                            </div>
                        </div>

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
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    minLength={6}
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

                            <p className="text-xs text-gray-400 mt-2">
                                Use at least 6 characters.
                            </p>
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
                                    Creating account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <FiArrowRight size={19} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Login Navigation */}
                    <p className="text-center text-sm text-gray-500 mt-8">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-[#075e54] hover:text-[#128c7e] transition"
                        >
                            Login
                        </Link>
                    </p>

                    <p className="text-center text-xs text-gray-400 mt-8">
                        By creating an account, you agree to use ChatApp
                        responsibly.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
