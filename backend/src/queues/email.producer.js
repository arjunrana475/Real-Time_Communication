import { getChannel } from "../config/rabbitmq.js";

export const publishEmailJob = async (data) => {
    const channel = getChannel();
    //binary message h ye 
    const message = Buffer.from(JSON.stringify(data));

    await new Promise((resolve, reject) => {

        // channel.sendToQueue(queueName, message, options, callback);

        channel.sendToQueue(
            "email.otp",
            message,
            {
                persistent: true,
                contentType: "application/json",
                expiration: "300000",//in miliseconds
            },
            (error) => {
                if (error) {
                    reject(error);
                } else {
                    resolve();
                }
            }
        );
    });
};