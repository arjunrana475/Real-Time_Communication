import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "../stores/auth.store";
import { replace, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { logout } from "../api/auth.api";
import { FiLogOut } from "react-icons/fi";
import {
    FiArrowLeft,
    FiUser,
    FiCamera,
    FiEdit2,
    FiLock,
    FiChevronDown,
    FiCheck
} from "react-icons/fi";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { onboardingSchema } from "../utils/onboarding.schema";
import { useDebounce } from "../hooks/useDebounce";
import { checkUsername, updateProfilePicture ,updateProfile} from "../api/user.api";

const bioOptions = [
    "Hey there! I am using WhatsApp.",
    "Available",
    "Busy",
    "At school",
    "At work",
    "At the gym",
    "Sleeping",
    "In a meeting",
    "Battery about to die",
    "Can't talk, WhatsApp only",
    "Urgent calls only"
];

const Profile = () => {
    const fileInputRef = useRef(null); //Provides access to the hidden file input
    const [selectedFile, setSelectedFile] = useState(null); //Stores the actual image file for uploading
    const [previewUrl, setPreviewUrl] = useState(null); //Stores the temporary URL for displaying the image

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const clearAuth = useAuthStore(state => state.clearAuth);

    const [showBioOptions, setShowBioOptions] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const setUser = useAuthStore(state => state.setUser);

    const user = useAuthStore(state => state.user);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        watch,
        setValue
    } = useForm({
        resolver: zodResolver(onboardingSchema),
        defaultValues: {
            name: user.name || "",
            username: user.username || "",
            bio: user.bio || ""
        },
        mode: "onChange"
    });

    const bio = watch("bio");
    const username = watch("username") || "";

    const normalizedUsername = username.trim().toLowerCase();

    const debouncedUsername = useDebounce(normalizedUsername, 500);

    const [usernameStatus, setUsernameStatus] = useState("idle");

    const handleEdit = () => {
        reset({
            name: user.name,
            username: user.username,
            bio: user.bio || ""
        });

        setIsEditing(true);
    };

    const handleCancel = () => {
        reset();
        setShowBioOptions(false);
        setIsEditing(false);
    };

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];
        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPEG, PNG and WebP images are allowed");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size cannot exceed 5 MB");
            return;
        }
        setSelectedFile(file);
    };

    const onSubmit = async (data) => {

        if (
            data.username !== user.username &&
            (
                usernameStatus !== "available" ||
                data.username !== debouncedUsername
            )
        ) {
            toast.error("Please choose an available username");
            return;
        }

        try {
            const response = await updateProfile(data);

            setUser(response.user);

            reset({
                name: response.user.name,
                username: response.user.username,
                bio: response.user.bio || ""
            });

            setShowBioOptions(false);
            setIsEditing(false);

            toast.success("Profile updated successfully");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to update profile"
            );
        }
    };

    const handleImageCancel = () => {
        setSelectedFile(null);
    };
    
    const handleImageUpload = async () => {
        if (!selectedFile || isUploading) return;

        setIsUploading(true);

        try {
            const response = await updateProfilePicture(selectedFile);

            setUser(response.user);

            setSelectedFile(null);

            toast.success("Profile picture updated successfully");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to upload profile picture"
            );

        } finally {
            setIsUploading(false);
        }
    };

    useEffect(() => {
        setUsernameStatus("idle");

        if (!isEditing) return;
        if (normalizedUsername === user.username) return;
        if (normalizedUsername !== debouncedUsername) return;

        const result = onboardingSchema.shape.username.safeParse(
            debouncedUsername
        );
        if (!result.success) return;

        let active = true;

        const availability = async () => {
            setUsernameStatus("checking");
            try {
                const response = await checkUsername(debouncedUsername);
                if (active) {
                    setUsernameStatus(
                        response.available ? "available" : "taken"
                    );
                }
            } catch (error) {
                if (active) setUsernameStatus("error");
            }
        };
        availability();
        return () => {
            active = false;
        };

    }, [isEditing, normalizedUsername, debouncedUsername, user.username]);

    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl(null);
            return;
        }
        // Generate a temporary URL for the selected image
        const url = URL.createObjectURL(selectedFile);

        setPreviewUrl(url);

        return () => {
            // Release the temporary URL to prevent memory leaks
            URL.revokeObjectURL(url);
        };
    }, [selectedFile]);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        try {
            const response = await logout();
            if (!response.success) {
                toast.error(response.message || "Failed to logout");
                return;
            }
            clearAuth();
            toast.success("Logged out successfully");
            navigate("/login", { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to logout");
        }
        finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0b141a] px-4 py-8">

            <div className="w-full max-w-md bg-[#202c33] p-8 rounded-2xl shadow-xl space-y-5">

                {/* Header */}

                <div className="flex items-center gap-3 text-white">
                    <button
                        onClick={() => navigate("/home")}
                        className="hover:text-[#25d366] transition"
                        aria-label="Back to home"
                    >
                        <FiArrowLeft size={22} />
                    </button>

                    <h1 className="text-xl font-semibold">
                        {isEditing ? "Edit Profile" : "My Profile"}
                    </h1>
                </div>

                {/* Profile Picture */}

                <div className="flex flex-col items-center gap-3 py-4">

                    <div className="w-28 h-28 rounded-full bg-[#37474f] flex items-center justify-center overflow-hidden">
                        {previewUrl || user.image ? (
                            <img
                                src={previewUrl || user.image}
                                alt="Profile"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <FiUser className="w-16 h-16 text-gray-400" />
                        )}
                    </div>

                    {/* Hidden File Input */}

                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageSelect}
                        className="hidden"
                    />

                    {/* Change Photo Button */}

                    <button
                        type="button" disabled={isUploading}
                        onClick={() => fileInputRef.current.click()}
                        className="flex items-center gap-2 text-[#25d366] hover:text-green-400 transition"
                    >
                        <FiCamera />
                        Change photo
                    </button>
                    {selectedFile && (
                        <div className="flex gap-3">

                            <button
                                type="button"
                                onClick={handleImageCancel}
                                disabled={isUploading}
                                className="border border-gray-500 text-white px-5 py-2 rounded-lg hover:bg-gray-700 transition disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleImageUpload}
                                disabled={isUploading}
                                className="bg-[#00a884] hover:bg-[#008f72] text-white px-5 py-2 rounded-lg transition disabled:opacity-50"
                            >
                                {isUploading ? "Uploading..." : "Upload"}
                            </button>

                        </div>
                    )}

                </div>

                {/* Profile Form */}

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5"
                >

                    {/* Full Name */}

                    <div>
                        <p className="text-[#25d366] text-sm mb-2">
                            Full Name
                        </p>

                        <div className="flex items-center justify-between gap-3 bg-[#111b21] border border-gray-600 rounded-lg px-4 py-3 focus-within:border-[#25d366]">

                            {isEditing ? (
                                <input
                                    type="text"
                                    aria-label="Full name"
                                    {...register("name")}
                                    className="w-full bg-transparent text-white outline-none"
                                />
                            ) : (
                                <>
                                    <p className="text-gray-300">
                                        {user.name}
                                    </p>

                                    <FiEdit2 className="text-gray-400" />
                                </>
                            )}

                        </div>

                        <p className="text-red-500 text-sm">
                            {errors.name?.message}
                        </p>
                        
                    </div>

                    {/* Username */}

                    <div>
                        <p className="text-[#25d366] text-sm mb-2">
                            Username
                        </p>

                        <div className="flex items-center justify-between gap-3 bg-[#111b21] border border-gray-600 rounded-lg px-4 py-3 focus-within:border-[#25d366]">

                            {isEditing ? (
                                <input
                                    type="text"
                                    aria-label="Username"
                                    {...register("username")}
                                    className="w-full bg-transparent text-white outline-none"
                                />
                            ) : (
                                <>
                                    <p className="text-gray-300">
                                        {user.username}
                                    </p>

                                    <FiEdit2 className="text-gray-400" />
                                </>
                            )}

                        </div>

                        <p className="text-red-500 text-sm">
                            {errors.username?.message}
                        </p>

                        {isEditing && (
                            <>
                                {usernameStatus === "checking" && (
                                    <p className="text-gray-400 text-sm">
                                        Checking availability...
                                    </p>
                                )}

                                {usernameStatus === "available" && (
                                    <p className="text-green-500 text-sm">
                                        Username is available
                                    </p>
                                )}

                                {usernameStatus === "taken" && (
                                    <p className="text-red-500 text-sm">
                                        Username is already taken
                                    </p>
                                )}

                                {usernameStatus === "error" && (
                                    <p className="text-red-500 text-sm">
                                        Unable to check availability
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                    {/* Bio */}

                    <div>
                        <p className="text-[#25d366] text-sm mb-2">
                            Bio
                        </p>

                        <div className="flex items-center justify-between gap-3 bg-[#111b21] border border-gray-600 rounded-lg px-4 py-3 focus-within:border-[#25d366]">

                            {isEditing ? (
                                <textarea
                                    rows={3}
                                    aria-label="Bio"
                                    {...register("bio")}
                                    className="w-full bg-transparent text-white outline-none resize-none"
                                />
                            ) : (
                                <>
                                    <p className="text-gray-300">
                                        {user.bio || "No bio added"}
                                    </p>

                                    <FiEdit2 className="text-gray-400" />
                                </>
                            )}

                        </div>

                        {/* Character Counter */}

                        {isEditing && (
                            <p className={`text-sm text-right mt-1 ${bio.length > 150 ? "text-red-500" : "text-gray-400"
                                }`}>
                                {bio.length}/150
                            </p>
                        )}

                        {/* Validation Error */}

                        <p className="text-red-500 text-sm">
                            {errors.bio?.message}
                        </p>

                        {/* Suggested Bio Dropdown */}

                        {isEditing && (
                            <div className="space-y-2 mt-3">

                                <button
                                    type="button"
                                    aria-expanded={showBioOptions}
                                    onClick={() => setShowBioOptions(prev => !prev)}
                                    className="w-full flex items-center justify-between bg-[#111b21] text-gray-300 px-4 py-3 rounded-lg border border-gray-600 hover:border-[#25d366] transition"
                                >
                                    Suggested bios

                                    <FiChevronDown
                                        className={`text-[#25d366] transition-transform duration-200 ${showBioOptions ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                {showBioOptions && (
                                    <div className="space-y-2 max-h-48 overflow-y-auto bg-[#111b21] border border-gray-600 rounded-lg p-2">

                                        {bioOptions.map((option) => (
                                            <button
                                                key={option}
                                                type="button"
                                                onClick={() => {
                                                    setValue("bio", option, {
                                                        shouldValidate: true,
                                                        shouldDirty: true
                                                    });

                                                    setShowBioOptions(false);
                                                }}
                                                className={`w-full flex items-center justify-between text-left px-4 py-2 rounded-lg transition ${bio === option
                                                        ? "bg-[#00a884] text-white"
                                                        : "text-gray-300 hover:bg-[#37474f]"
                                                    }`}
                                            >
                                                {option}

                                                {bio === option && <FiCheck />}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Email - Read Only */}

                    <div>
                        <p className="text-[#25d366] text-sm mb-2">
                            Email
                        </p>

                        <div className="flex items-center justify-between gap-3 bg-[#111b21] border border-gray-600 rounded-lg px-4 py-3">

                            <p className="text-gray-300">
                                {user.email}
                            </p>

                            <FiLock className="text-gray-400" />

                        </div>
                    </div>

                    {/* Action Buttons */}

                    {isEditing ? (
                        <div className="flex gap-3">

                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={isSubmitting}
                                className="flex-1 border border-gray-500 text-white py-3 rounded-lg hover:bg-gray-700 transition"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    isSubmitting ||
                                    (
                                        normalizedUsername !== user.username &&
                                        (
                                            usernameStatus !== "available" ||
                                            normalizedUsername !== debouncedUsername
                                        )
                                    )
                                }
                                className="flex-1 bg-[#00a884] hover:bg-[#008f72] text-white py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? "Saving..." : "Save Changes"}
                            </button>

                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={handleEdit}
                            className="w-full bg-[#00a884] hover:bg-[#008f72] text-white py-3 rounded-lg transition"
                        >
                            Edit Profile
                        </button>
                    )}

                </form>
                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut || isUploading || isSubmitting}
                    className="w-full flex items-center justify-center gap-2 border border-red-500 text-red-500 hover:bg-red-500/10 py-3 rounded-lg transition disabled:opacity-50"
                >
                    <FiLogOut />
                    {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
            </div>
        </div>
    );
};

export default Profile;