import jwt from "jsonwebtoken"

const isAuth = async (req, res, next) => {
    try {
        let token = req.cookies.token;
        if (!token) {
            return res.status(400).json({ message: "Token not found" });
        }
        let verifyToken = await jwt.verify(token, process.env.JWT_SECRET);
        console.log(verifyToken);

    }
    catch (e) {
        console.log("isAuth error" + e);
    }
}