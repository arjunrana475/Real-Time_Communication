import crypto from "node:crypto";
import { generateOTP, hashOTP } from "../utils/otp.js";
import redisClient from "../config/redis.js";
import { publishEmailJob } from "../queues/email.producer.js";

export const requestOTP = async (email) => {

    const cooldownKey = `auth:cooldown:${email}`;
    const otpKey = `auth:otp:${email}`;

    const requestId = crypto.randomUUID();

    const result = await redisClient.set(
        cooldownKey,
        requestId,
        {
            EX: 60,
            NX: true,
        }
    );

    if (result === null) {
        const error = new Error("Please wait before requesting another OTP");
        error.statusCode = 429;
        throw error;
    }

    try {
        const otp = generateOTP();
        const expiresAt = Date.now() + 300000;
        const hashedOTP = hashOTP(email, otp);

        const otpData = JSON.stringify({
            requestId,
            hashedOTP,
            expiresAt,
        });

        const stored = await redisClient.eval(
            `
            if redis.call("GET", KEYS[1]) == ARGV[1] then
                redis.call("SET", KEYS[2], ARGV[2], "EX", 300)
                return 1
            end
            return 0
            `,
            {
                keys: [cooldownKey, otpKey],
                arguments: [requestId, otpData],
            }
        );

        if (stored !== 1) {
            throw new Error("OTP request expired");
        }
        await publishEmailJob({
            email,
            otp,
            requestId,
            expiresAt,
        });

    } catch (error) {

        try {
            await redisClient.eval(
                `
                if redis.call("GET", KEYS[1]) == ARGV[1] then
                    return redis.call("DEL", KEYS[1])
                end
                return 0
                `,
                {
                    keys: [cooldownKey],
                    arguments: [requestId],
                }
            );
        } catch (cleanupError) {
            console.error("Cooldown cleanup failed:", cleanupError.message);
        }

        throw error;
    }
};