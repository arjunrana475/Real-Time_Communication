import "dotenv/config";
import amqp from "amqplib";

let connection;
let channel;

export const connectRabbitMQ = async () => {

    connection = await amqp.connect(
        process.env.RABBITMQ_URL
    );

    channel = await connection.createConfirmChannel();

    await channel.assertQueue("email.otp", {
        durable: true,
    });

    console.log("RabbitMQ connected successfully");
};

export const getChannel = () => {
    if (!channel) {
        throw new Error("RabbitMQ channel not initialized");
    }

    return channel;
};