import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import validator from "validator";
import { requestOTP } from "../servies/auth.service.js";


// ================= SIGNUP =================
export const sendOTP = async (req,res) => {
    try { 
        const { email} = req.body;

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
        console.error("Signup error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
 }