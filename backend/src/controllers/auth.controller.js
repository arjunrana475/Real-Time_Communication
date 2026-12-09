import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import validator from "validator";
import {
    requestOTP,
    verifyOTPService
} from "../services/auth.service.js";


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

        const user = await verifyOTPService(
            normalizedEmail,
            normalizedOTP
        );

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully",
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                isProfileComplete: user.isProfileComplete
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