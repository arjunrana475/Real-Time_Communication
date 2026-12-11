import { verifyAccessToken } from "../utils/token.js";

export const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader ||
            !authHeader.startsWith("Bearer ")) {

            return res.status(401).json({
                success: false,
                message: "Access token required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = verifyAccessToken(token);

        if (decoded.tokenType !== "access" ||
            typeof decoded.sub !== "string" ||
            !decoded.sub) {

            return res.status(401).json({
                success: false,
                message: "Invalid access token"
            });
        }

        // {
        //     tokenType: "access",
        //         iat: 1796888173,
        //             exp: 1796889073,
        //                 aud: "whatsapp-api",
        //                     iss: "whatsapp-auth",
        //                         sub: "6b1851934e850ab5a2661960"
        // }

        req.user = {
            id: decoded.sub
        };

        next();

    } catch (error) {

        if (error.name === "TokenExpiredError") {

            return res.status(401).json({
                success: false,
                message: "Access token expired",
                code: "ACCESS_TOKEN_EXPIRED"
            });
        }

        return res.status(401).json({
            success: false,
            message: "Invalid access token"
        });
    }
};