const express = require("express");
const router = express.Router();

const bloodBankController = require("./bloodbank.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const requireRole = require("../../middleware/role.middleware");
const objectIdMiddleware = require("../../middleware/objectId.middleware");
const validationMiddleware = require("../../middleware/validation.middleware");

const adminOnly = [authMiddleware, requireRole("admin")];

router.post("/", ...adminOnly, validationMiddleware, bloodBankController.createBloodBank);
router.get("/", ...adminOnly, bloodBankController.getAllBloodBanks);
router.get("/:id", ...adminOnly, objectIdMiddleware, bloodBankController.getBloodBankById);
router.put("/:id", ...adminOnly, objectIdMiddleware, validationMiddleware, bloodBankController.updateBloodBank);
router.delete("/:id", ...adminOnly, objectIdMiddleware, bloodBankController.deleteBloodBank);

module.exports = router;
