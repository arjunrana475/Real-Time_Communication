import { useState, useEffect } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";
import { verifyOTP, sendOTP } from "../api/auth.api";
import { useAuthStore } from "../stores/auth.store";
import toast from "react-hot-toast";
import { FiShield, FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function VerifyOTP() {
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email; // optional chaining
//{ Suppose someone directly types /verify-otp in a new browser tab.There may be no navigation state.

// Without optional chaining, accessing location.state.email could crash the application.

// With optional chaining, it simply returns undefined.
// }

    const setAuth = useAuthStore(state => state.setAuth);
    const setInitializing = useAuthStore(state => state.setInitializing);

    const [otp, setOtp] = useState("");
    const [isVerifying, setIsVerifying] = useState(false);
    const [isResending, setIsResending] = useState(false);

    const [resendAvailableAt, setResendAvailableAt] = useState(
        location.state?.resendAvailableAt || 0
    );

    const [remainingTime, setRemainingTime] = useState(
        () => Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000))
    );

    // Resend countdown
    useEffect(() => {
        const updateTimer = () => {
            const remaining = Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000));
            setRemainingTime(remaining);
        };
        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
//{ clearInterval() stops the interval associated with the provided ID.

// React executes this cleanup function when:
// - The component unmounts(you leave the verification page).
// - The dependency resendAvailableAt changes, before running the effect again.}
    }, [resendAvailableAt]);

    // Verify OTP
    const handleVerify = async (e) => {
        e.preventDefault();

        if (isVerifying || isResending) return;

        if (!/^\d{6}$/.test(otp)) {
            toast.error("Enter a valid 6-digit OTP");
            return;
        }

        try {
            setIsVerifying(true);

            const response = await verifyOTP(email, otp);
            const { user, accessToken } = response;

            setAuth(user, accessToken);
            setInitializing(false);//isInitializing — Are we still determining whether the user is logged in?

            toast.success("Login successful!");

            navigate(
                user.isProfileComplete ? "/home" : "/onboarding",
                { replace: true }
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "OTP verification failed"
            );
        } finally {
            setIsVerifying(false);
        }
    };

    // Resend OTP
    const handleResend = async () => {
        if (isResending || isVerifying || Date.now() < resendAvailableAt)
            return;
        try {
            setIsResending(true);
            await sendOTP(email);
            setOtp("");
            setResendAvailableAt(Date.now() + 60000);
            toast.success("OTP request accepted. Check your email!");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to resend OTP"
            );
        } finally {
            setIsResending(false);
        }
    };

    if (!email) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0b141a] px-4">
            <div className="w-full max-w-md bg-[#202c33] p-8 rounded-2xl shadow-xl">

                <button
                    type="button"
                    disabled={isVerifying || isResending}
                    onClick={() => navigate("/login", { replace: true })}
                    className="flex items-center gap-2 text-gray-400 hover:text-white disabled:opacity-50"
                >
                    <FiArrowLeft />
                    Change email
                </button>

                <div className="flex flex-col items-center mt-6">
                    <FiShield className="text-[#25d366] text-6xl mb-4" />
                    <h1 className="text-3xl font-bold text-white text-center">
                        Verify your email
                    </h1>
                    <p className="text-gray-400 text-center mt-2">
                        Enter the 6-digit verification code sent to
                    </p>
                    <p className="text-[#25d366] font-medium mt-2 break-all">
                        {email}
                    </p>
                </div>

                <form onSubmit={handleVerify} className="mt-8 space-y-6">

                    <OTPInput
                        maxLength={6}//Allows a maximum of six characters
                        value={otp} 
                        onChange={setOtp}
                        pattern={REGEXP_ONLY_DIGITS}//Restricts input to digits
                        disabled={isVerifying || isResending} //Disables input during API operations
                        aria-label="Six digit verification code"//Helps screen readers identify the input
                        containerClassName="w-full"//Applies Tailwind styling to the container
                        render={({ slots }) => ( 
                    // { This is a React pattern called Render Props.

                    // The library(input-OTP) essentially tells us:
                    // I will manage the input, keyboard events, focus, selection and characters. You decide how to display them.

                    // The library calls our render function and provides an object containing slots, among other properties.}
                            <div className="flex justify-center gap-2">

                                {slots.map((slot, index) => (
                                    <div
                                        key={index}
                                        className={`
                                            relative flex-1 max-w-12 h-14
                                            flex items-center justify-center
                                            bg-[#111b21] text-white
                                            text-2xl font-semibold
                                            rounded-lg border
                                            ${slot.isActive
                                                ? "border-[#25d366]"
                                                : "border-gray-600"}
                                        `}
                                    >
                                        {slot.char}

                                        {slot.hasFakeCaret && ( //A caret is the blinking vertical cursor you see while typing.
                                            <div className="absolute w-0.5 h-6 bg-white animate-pulse" />
                                        )}
                                    </div>
                                ))}

                            </div>
                        )}
                    />

                    <button
                        type="submit"
                        disabled={
                            isVerifying ||
                            isResending ||
                            otp.length !== 6
                        }
                        className="w-full flex items-center justify-center gap-2 bg-[#00a884] hover:bg-[#008f72] text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isVerifying ? (
                            <>
                                <AiOutlineLoading3Quarters className="animate-spin" />
                                Verifying...
                            </>
                        ) : (
                            <>
                                Verify and continue
                                <FiArrowRight />
                            </>
                        )}
                    </button>

                </form>

                <div className="text-center mt-6">
                    <p className="text-gray-400 text-sm">
                        Didn't receive the code?
                    </p>

                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={
                            remainingTime > 0 ||
                            isResending ||
                            isVerifying
                        }
                        className="text-[#25d366] mt-2 font-medium disabled:text-gray-500 disabled:cursor-not-allowed"
                    >
                        {isResending
                            ? "Sending OTP..."
                            : remainingTime > 0
                                ? `Resend OTP in ${remainingTime}s`
                                : "Resend OTP"}
                    </button>
                </div>
            </div>

        </div>
    );
}

export default VerifyOTP;