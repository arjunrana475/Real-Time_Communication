import validator from "validator";

import {
    requestOTP,
    verifyOTPService
} from "../services/auth.service.js";
import {
    refreshSession,
    revokeSession
} from "../services/session.service.js";

// ================= SIGNUP =================
export const sendOTP = async (req,res) => {
    try { 
        const { email} = req.body ;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Enter a email first",
            });
        }

        if ( typeof email !== "string" ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input",
            });
        }
        const normalizedEmail = email.trim().toLowerCase();

        if (!validator.isEmail(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address",
            });
        }

        await requestOTP(normalizedEmail);

        return res.status(202).json({
            success: true,
            message: "OTP request accepted",
        });
    }
    catch (error) {

        if (error.statusCode === 429) {
            return res.status(429).json({
                success: false,
                message: error.message
            });
        }

        console.error("Send OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
 }

export const verifyOTP = async (req, res) => {

    try {

        const { email, otp } = req.body || {};

        if (typeof email !== "string" ||
            typeof otp !== "string") {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedOTP = otp.trim();

        if (!validator.isEmail(normalizedEmail)) {

            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        if (!/^\d{6}$/.test(normalizedOTP)) {
            return res.status(400).json({
                success: false,
                message: "OTP must contain exactly 6 digits"
            });
        }

        const userAgent = req.get("User-Agent") || "";
        const ipAddress = req.ip || "";

        const { user,accessToken,refreshToken,expiresAt } = await verifyOTPService(
            normalizedEmail,
            normalizedOTP,
            userAgent,
            ipAddress
        );
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,//Prevents JavaScript from reading the cookie
            secure: process.env.NODE_ENV === "production",//Restricts cookie transmission to secure connections when enabled
            sameSite: "lax",//Restricts most cross-site cookie transmission
            expires: expiresAt,
            path: "/api/auth"
        });

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            message: "Login successful",
            accessToken,
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                username: user.username,
                image: user.image,
                bio: user.bio,
                isProfileComplete: user.isProfileComplete,
                lastSeen: user.lastSeen,
                createdAt: user.createdAt
            }
        });


    } catch (error) {

        if (error.statusCode === 400 ||
            error.statusCode === 429) {

            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        console.error("Verify OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const refresh = async (req, res) => {

    try {

        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token required"
            });
        }

        const {
            accessToken,
            refreshToken: newRefreshToken,
            expiresAt
        } = await refreshSession(refreshToken);

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            expires: expiresAt,
            path: "/api/auth"
        });

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            accessToken
        });

    } catch (error) {

        if (error.statusCode === 401) {
            return res.status(401).json({
                success: false,
                message: error.message
            });
        }

        console.error("Refresh token error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const logout = async (req, res) => {

    try {

        const refreshToken = req.cookies?.refreshToken;

        // Revoke session from MongoDB
        await revokeSession(refreshToken);

        // Clear refresh token cookie
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/auth"
        });

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {

        console.error("Logout error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    }
};