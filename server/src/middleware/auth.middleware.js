const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {
        const authorization = req.headers.authorization;
        const [scheme, token] = authorization ? authorization.split(" ") : [];

        if (scheme !== "Bearer" || !token) {
            return res.status(401).json({
                success: false,
                message: "Access denied; a bearer token is required"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();

    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        return next(error);
    }
};

module.exports = authMiddleware;