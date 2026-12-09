import "dotenv/config";
import { sendOTPEmail } from "../services/mail.service.js";

import {
    connectRabbitMQ,
    getChannel
} from "../config/rabbitmq.js";

import redisClient, {
    connectRedis
} from "../config/redis.js";

const startWorker = async () => {
    try {
        await connectRedis();
        await connectRabbitMQ();

        const channel = getChannel();

        await channel.prefetch(1);

        await channel.consume(
            "email.otp",
            async (message) => {

                if (!message) return;

                try {
                    const data = JSON.parse(
                        message.content.toString()
                    );

                    const {
                        email,
                        otp,
                        requestId,
                        expiresAt
                    } = data;

                    // 1. Check expiration
                    if (Date.now() >= expiresAt) {
                        channel.ack(message);
                        return;
                    }

                    // 2. Retrieve OTP metadata
                    const otpKey = `auth:otp:${email}`;

                    const storedData = await redisClient.get(otpKey);

                    // 3. Check whether OTP exists
                    if (!storedData) {
                        channel.ack(message);
                        return;
                    }

                    const storedOTP = JSON.parse(storedData);

                    // 4. Check for outdated requests
                    if (storedOTP.requestId !== requestId) {
                        channel.ack(message);
                        return;
                    }

                    // 5. Check stored expiration
                    if (Date.now() >= storedOTP.expiresAt) {
                        channel.ack(message);
                        return;
                    }

                    // 6. Email delivery (pending)
                    console.log("Valid email job received");

                    // Nodemailer integration goes here
                    await sendOTPEmail(email, otp);

                    channel.ack(message);

                    console.log("OTP email accepted by SMTP server");

                    // ACK only after successful email delivery

                } catch (error) {
                    console.error(
                        "Email job processing failed:",
                        error.message
                    );

                    channel.nack(message, false, false);
                }
            },
            {
                noAck: false
            }
        );

        console.log("Email worker started successfully");

    } catch (error) {
        console.error(
            "Worker startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startWorker();