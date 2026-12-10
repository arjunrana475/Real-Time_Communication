import crypto from "node:crypto";
import { generateOTP, hashOTP } from "../utils/otp.js";
import redisClient from "../config/redis.js";
import { publishEmailJob } from "../queues/email.producer.js";
import User from "../models/user.model.js";
import { createSession } from "./session.service.js";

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

export const verifyOTPService = async (email, otp, userAgent = "",ipAddress = "") => {

    const otpKey = `auth:otp:${email}`;
    const hashedOTP = hashOTP(email, otp);

    // Code	Meaning--
    // 0	OTP unavailable or expired
    // 1	Verification successful
    // 2	Incorrect OTP
    // 3	Maximum attempts reached


//        Lua function--                             Purpose--
//     redis.call("GET", KEYS[1])	         Retrieve OTP metadata
//     cjson.decode(data)	                 Convert JSON into a Lua table
//     cjson.encode(data)	                 Convert a Lua table into JSON
//     tonumber(ARGV[2])	                 Convert string into number
//     redis.call("DEL", KEYS[1])	         Consume OTP
//     redis.call("SET", ..., "KEEPTTL")	 Update attempts without extending validity
  
    
    // Variable--	VS        Value--
    // KEYS[1]	         Redis OTP key
    // ARGV[1]	         Submitted OTP's HMAC
    // ARGV[2]	         Current timestamp
    // ARGV[3]	         Maximum attempts(5)


//     JavaScript--	   VS    Equivalent Lua--
//     const / let	        local (local variable)
//     !value	           not value
//     JSON.parse()	        cjson.decode()
//     JSON.stringify()	    cjson.encode()
//     Number()	            tonumber()
//     if (...) { }         if ... then ...end
//     \|\|                 or


    const result = await redisClient.eval(
        `
        local storedData = redis.call("GET", KEYS[1])

        if not storedData then
            return 0
        end

        local data = cjson.decode(storedData)

        if tonumber(data.expiresAt) <= tonumber(ARGV[2]) then
            redis.call("DEL", KEYS[1])
            return 0
        end

        local attempts = tonumber(data.attempts or 0)
        local maxAttempts = tonumber(ARGV[3])

        if attempts >= maxAttempts then
            redis.call("DEL", KEYS[1])
            return 3
        end

        if data.hashedOTP == ARGV[1] then
            redis.call("DEL", KEYS[1])
            return 1
        end

        data.attempts = attempts + 1

        if data.attempts >= maxAttempts then
            redis.call("DEL", KEYS[1])
            return 3
        end

        redis.call(
            "SET",
            KEYS[1],
            cjson.encode(data),
            "KEEPTTL"
        )

        return 2
        `,
        {
            keys: [otpKey],
            arguments: [
                hashedOTP,
                Date.now().toString(),
                "5"
            ]
        }
    );

    if (result === 1) {

        const user = await User.findOneAndUpdate(
            { email },
            {
                $setOnInsert: {//Sets the specified fields only during insertion.
                    email
                }
            },
            {
                upsert: true,//creates a user if the email does not exist
                new: true,//Returns the resulting user document.
                setDefaultsOnInsert: true //Applies the default values defined in our user schema when inserting.
            }
        );
        const session = await createSession(
            user._id,
            userAgent,
            ipAddress
        );

        return {
            user,
            ...session
        };

        // { same as this 
        //         user,
        //         accessToken,
        //         refreshToken,
        //         expiresAt
        // }
    }

    const error = new Error(
        result === 3
            ? "Maximum attempts reached. Request a new OTP"
            : result === 2
                ? "Incorrect OTP"
                : "OTP expired or unavailable"
    );

    error.statusCode = result === 3 ? 429 : 400;

    throw error;
};