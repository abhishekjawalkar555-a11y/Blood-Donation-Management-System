const authService = require("./auth.service");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginAdmin = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        
        if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        
        const result = await authService.loginAdmin(email, password);

        res.status(200).json({
            success: true,
            message: "Admin login successful",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

const loginDonor = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (!emailPattern.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        const result = await authService.loginDonor(email, password);

        res.status(200).json({
            success: true,
            message: "Donor login successful",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

const loginRecipient = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (!emailPattern.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        const result = await authService.loginRecipient(email, password);

        res.status(200).json({
            success: true,
            message: "Recipient login successful",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    loginAdmin,
    loginDonor,
    loginRecipient
};