import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Session from "../models/session.model.js";

import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken,
    verifyRefreshToken
} from "../utils/token.js";


// 1. CREATE SESSION

export const createSession = async (
    userId,
    userAgent = "",
    ipAddress = ""
) => {

    const sessionId = new mongoose.Types.ObjectId();

    const accessToken = generateAccessToken(userId);

    const refreshToken = generateRefreshToken(
        userId,
        sessionId
    );

    const refreshTokenHash = hashRefreshToken(refreshToken);

    const decoded = jwt.decode(refreshToken);

    const expiresAt = new Date(decoded.exp * 1000);

    await Session.create({
        _id: sessionId,
        userId,
        refreshTokenHash,
        userAgent,
        ipAddress,
        expiresAt
    });

    return {
        accessToken,
        refreshToken,
        expiresAt
    };
};


// 2. REFRESH SESSION

export const refreshSession = async (refreshToken) => {

    let decoded;

    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
        const err = new Error("Invalid or expired refresh token");
        err.statusCode = 401;
        throw err;
    }

    if (
        decoded.tokenType !== "refresh" ||
        !mongoose.isObjectIdOrHexString(decoded.sub) ||
        !mongoose.isObjectIdOrHexString(decoded.sessionId)
    ) {
        const error = new Error("Invalid refresh token payload");
        error.statusCode = 401;
        throw error;
    }

    const userId = decoded.sub;
    const sessionId = decoded.sessionId;

    const incomingHash = hashRefreshToken(refreshToken);

    const accessToken = generateAccessToken(userId);

    const newRefreshToken = generateRefreshToken(
        userId,
        sessionId
    );

    const newHash = hashRefreshToken(newRefreshToken);

    const newDecoded = jwt.decode(newRefreshToken);

    const expiresAt = new Date(newDecoded.exp * 1000);

    const session = await Session.findOneAndUpdate(
        {
            _id: sessionId,
            userId,
            refreshTokenHash: incomingHash,
            expiresAt: { $gt: new Date() }
        },
        {
            $set: {
                refreshTokenHash: newHash,
                expiresAt
            }
        },
        {
            new: true
        }
    );

    if (!session) {
        const error = new Error("Invalid or expired session");
        error.statusCode = 401;
        throw error;
    }

    return {
        accessToken,
        refreshToken: newRefreshToken,
        expiresAt
    };
};


// 3. REVOKE SESSION // DELETE matching session from MongoDB

export const revokeSession = async (refreshToken) => {

    if (!refreshToken) {
        return;
    }

    let decoded;

    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
        return;
    }

    if (
        decoded.tokenType !== "refresh" ||
        !mongoose.isObjectIdOrHexString(decoded.sub) ||
        !mongoose.isObjectIdOrHexString(decoded.sessionId)
    ) {
        return;
    }

    const userId = decoded.sub;
    const sessionId = decoded.sessionId;

    const incomingHash = hashRefreshToken(refreshToken);

    await Session.deleteOne({
        _id: sessionId,
        userId,
        refreshTokenHash: incomingHash
    });
};