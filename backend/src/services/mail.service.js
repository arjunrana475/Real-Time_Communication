import "dotenv/config";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: true,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export const sendOTPEmail = async (email, otp) => {

    await transporter.sendMail({
        from: `"Apka pyaara" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Your verification code",

        text: `Your OTP is ${otp}. It is valid for 5 minutes. Do not share it with anyone.`,
    });
};