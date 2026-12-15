import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import toast from "react-hot-toast";
import { checkUsername, completeProfile } from "../api/user.api";
import { useDebounce } from "../hooks/useDebounce";
import { useAuthStore } from '../stores/auth.store';
import { onboardingSchema } from "../utils/onboarding.schema";

const Onboarding = () => {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        watch //	Observes changing input values
    } = useForm({
        resolver: zodResolver(onboardingSchema),//Connects our Zod schema

        defaultValues: {
            name: "",
            username: "",
            bio: ""
        },
        mode: "onChange"//Determines when validation happens
    });
    const user = useAuthStore(state => state.user);
    const setUser = useAuthStore(state => state.setUser);
    const username = watch("username");
    const bio = watch("bio");
    

    const normalizedUsername = username.trim().toLowerCase();
    const debouncedUsername = useDebounce(normalizedUsername, 500);

    const [usernameStatus, setUsernameStatus] = useState("idle");

    useEffect(() => {
        setUsernameStatus("idle");
        if (normalizedUsername !== debouncedUsername) return;
        const result = onboardingSchema.shape.username.safeParse(debouncedUsername);
        if (!result.success) return;
        let active = true;
        const availability = async () => {
            setUsernameStatus("checking");
            try {
                const response = await checkUsername(debouncedUsername);
                if (active) setUsernameStatus(response.available ? "available" : "taken");
            }
            catch (error) {
                if (active) setUsernameStatus("error");
            }
        };
        availability();
        return () => {
            active = false;
        };
    }, [debouncedUsername, normalizedUsername])

    const onSubmit = async (data) => {
        if (usernameStatus !== "available" || data.username !== debouncedUsername) {
            toast.error("Please chooose an available username");
            return;
        }
        try {
            const response = await completeProfile(data);
            setUser(response.user);
            toast.success("Profile completed successfully!");
        }
        catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to complete profile"
            );
        }
    };

    if (user.isProfileComplete) return <Navigate to="/home" replace />

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0b141a] px-4">

            <div className="w-full max-w-md bg-[#202c33] p-8 rounded-2xl shadow-xl">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">
                        Complete your profile
                    </h1>
                    <p className="text-gray-400 text-sm mt-2">
                        Let's get to know you better
                    </p>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                        <label
                            htmlFor="name"
                            className="block text-gray-300 mb-2"
                        >
                            Full Name
                        </label>
                        <div className="flex items-center gap-3 bg-[#111b21] border border-gray-600 rounded-lg px-4 focus-within:border-[#25d366]">
                            <input
                                id="name"
                                type="text"
                                {...register("name")}
                                placeholder="Enter your name"
                                className="w-full bg-transparent text-white py-3 outline-none"
                            />
                        </div>

                        <p className="text-red-500 text-sm">
                            {errors.name?.message}
                        </p>
                    </div>
                    <div>
                        <label
                            htmlFor="username"
                            className="block text-gray-300 mb-2"
                        >
                            Username
                        </label>
                        <div className="flex items-center gap-3 bg-[#111b21] border border-gray-600 rounded-lg px-4 focus-within:border-[#25d366]">
                            <input
                                id="username"
                                type="text"
                                {...register("username")}
                                placeholder="Choose a username for you"
                                className="w-full bg-transparent text-white py-3 outline-none"
                            />
                        </div>

                        <p className="text-red-500 text-sm">
                            {errors.username?.message}
                        </p>
                        {usernameStatus === "checking" && (
                            <p className="text-gray-400 text-sm">Checking availability...</p>
                        )}

                        {usernameStatus === "available" && (
                            <p className="text-green-500 text-sm">Username is available</p>
                        )}

                        {usernameStatus === "taken" && (
                            <p className="text-red-500 text-sm">Username is already taken</p>
                        )}

                        {usernameStatus === "error" && (
                            <p className="text-red-500 text-sm">Unable to check availability</p>
                        )}
                    </div>
                    <div>
                        <label
                            htmlFor="bio"
                            className="block text-gray-300 mb-2"
                        >
                            Bio (Optional)
                        </label>
                        <div className="flex items-center gap-3 bg-[#111b21] border border-gray-600 rounded-lg px-4 focus-within:border-[#25d366]">
                            <textarea
                                id="bio"
                                rows={3}
                                {...register("bio")}
                                placeholder=" Tell us about yourself..."
                                className="w-full bg-transparent text-white py-3 outline-none  resize-none"
                            />
                        </div>
                        <p className="text-gray-400 text-sm text-right">
                            {bio.length}/150
                        </p>

                        <p className="text-red-500 text-sm">
                            {errors.bio?.message}
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={
                            isSubmitting ||
                            usernameStatus !== "available" ||
                            normalizedUsername !== debouncedUsername
                        }
                        className="w-full bg-[#00a884] hover:bg-[#008f72] 
    text-white font-semibold py-3 rounded-lg transition 
    disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? "Submitting..." : "Complete Profile"}
                    </button>

                </form>
            </div>
        </div>
    )
}

export default Onboarding;

