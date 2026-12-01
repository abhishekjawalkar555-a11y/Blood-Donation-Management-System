const Admin = require("./admin.model");
const authMiddleware = require("../../middleware/auth.middleware");
const requireRole = require("../../middleware/role.middleware");

const adminOnly = requireRole("admin");

const adminRegistrationMiddleware = async (req, res, next) => {
    try {
        const existingAdmin = await Admin.exists({});
        if (!existingAdmin) {
            return next();
        }

        return authMiddleware(req, res, () => adminOnly(req, res, next));
    } catch (error) {
        return next(error);
    }
};

module.exports = adminRegistrationMiddleware;
