const express = require("express");
const router = express.Router();

const adminController = require("./admin.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const requireRole = require("../../middleware/role.middleware");
const objectIdMiddleware = require("../../middleware/objectId.middleware");
const adminRegistrationMiddleware = require("./adminRegistration.middleware");

const adminOnly = [authMiddleware, requireRole("admin")];


router.post("/", adminRegistrationMiddleware, adminController.createAdmin);

router.post("/register", adminRegistrationMiddleware, adminController.createAdmin);


router.get("/", ...adminOnly, adminController.getAllAdmins);


router.get("/:id", ...adminOnly, objectIdMiddleware, adminController.getAdminById);


router.put("/:id", ...adminOnly, objectIdMiddleware, adminController.updateAdmin);


router.delete("/:id", ...adminOnly, objectIdMiddleware, adminController.deleteAdmin);

module.exports = router;
