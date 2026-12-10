import "dotenv/config";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

export const generateAccessToken = (userId) => {
    return jwt.sign(
        {
            tokenType: "access"
        },
        process.env.JWT_ACCESS_SECRET,
        {
            algorithm: "HS256",
            subject: userId.toString(),
            expiresIn: process.env.JWT_ACCESS_EXPIRY,
            issuer: "whatsapp-auth",
            audience: "whatsapp-api"
        }
    );
};

export const generateRefreshToken = (userId, sessionId) => {
    return jwt.sign(
        {
            tokenType: "refresh",
            sessionId: sessionId.toString()
        },
        process.env.JWT_REFRESH_SECRET,
        {
            algorithm: "HS256",
            subject: userId.toString(),
            jwtid: crypto.randomUUID(),
            expiresIn: process.env.JWT_REFRESH_EXPIRY,
            issuer: "whatsapp-auth",
            audience: "whatsapp-refresh"
        }
    );
};

export const hashRefreshToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

};

export const verifyAccessToken = (token) => {
    return jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET,
        {
            algorithms: ["HS256"],
            issuer: "whatsapp-auth",
            audience: "whatsapp-api"
        }
    );

};

export const verifyRefreshToken = (token) => {
    return jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET,
        {
            algorithms: ["HS256"],
            issuer: "whatsapp-auth",
            audience: "whatsapp-refresh"
        }
    );

};