const notFoundMiddleware = (req,res,next) => {
    res.status(404).json({
        success : false,
        message: "api route not found!"
    });
};

module.exports = notFoundMiddleware;