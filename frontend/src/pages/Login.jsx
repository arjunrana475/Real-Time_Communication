import { useState } from "react";
import { sendOTP } from "../api/auth.api";
import toast from "react-hot-toast";
import { FaWhatsapp } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { FiArrowRight } from "react-icons/fi";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        const normalizedEmail = email.trim().toLowerCase();
        if (!normalizedEmail) {
            toast.error("Email is required");
            return;
        }
        try {
            setIsLoading(true);
            await sendOTP(normalizedEmail);
            toast.success("OTP request accepted. Check your email!");
            navigate("/verify-otp", {
                state: {
                    email: normalizedEmail,
                    resendAvailableAt: Date.now() + 60000, // Stores when the next OTP can be requested i.e 60 sec from now 
            }})

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0b141a] px-4">

            <div className="w-full max-w-md bg-[#202c33] p-8 rounded-2xl shadow-xl">

                <div className="flex flex-col items-center">
                    <FaWhatsapp className="text-[#25d366] text-6xl mb-4" />
                    <h1 className="text-3xl font-bold text-white">
                        WhatsApp Clone
                    </h1>
                    <p className="text-gray-400 text-center mt-2">
                        Connect with the people who matter.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-gray-300 mb-2"
                        >
                            Email address
                        </label>

                        <div className="flex items-center gap-3 bg-[#111b21] border border-gray-600 rounded-lg px-4 focus-within:border-[#25d366]">
                            <MdEmail className="text-gray-400 text-xl" />
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                disabled={isLoading}
                                className="w-full bg-transparent text-white py-3 outline-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit" disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 bg-[#00a884] hover:bg-[#008f72] text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <>
                            <AiOutlineLoading3Quarters className="animate-spin" />
                            Sending OTP...
                            </>
                        ) : (
                            <>
                            Send verification code <FiArrowRight />
                            </>
                        )}
                    </button>
                </form>

                <p className="text-gray-400 text-sm text-center mt-6 ">
                    No password required. Just your email.
                </p>
            </div>

        </div>
    );
}

export default Login;