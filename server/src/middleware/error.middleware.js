const errorMiddleware = (err , req , res, next) => {
    let statusCode = err.statusCode || 500;
    let message = statusCode === 500 ? "Internal server error" : err.message;

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = err.message;
    } else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid value";
    } else if (err.code === 11000) {
        statusCode = 409;
        const duplicateField = Object.keys(err.keyPattern || {})[0];
        message = duplicateField
            ? `${duplicateField} already exists`
            : "A record with these details already exists";
    }

    if (statusCode >= 500) {
        console.error(err);
    }

    res.status(statusCode).json({
        success : false,
        message: message || "Request failed"
    });
};

module.exports = errorMiddleware;