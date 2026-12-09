import crypto from "node:crypto";

export const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

export const hashOTP = (email, otp) => {
    return crypto
        .createHmac("sha256", process.env.OTP_SECRET)
        .update(`${email}:${otp}`)
        .digest("hex");
};