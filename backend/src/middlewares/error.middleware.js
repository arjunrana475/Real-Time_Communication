import multer from "multer";

export const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof multer.MulterError) {

        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                success: false,
                message: "Image must not exceed 5 MiB"
            });
        }

        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    const statusCode = err.statusCode || 500;

    console.error("Request error:", err.message);

    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? "Internal server error"
            : err.message
    });
};