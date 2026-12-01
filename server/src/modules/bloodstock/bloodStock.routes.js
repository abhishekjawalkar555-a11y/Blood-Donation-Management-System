const express = require("express");
const router = express.Router();

const bloodstockController = require("./bloodStock.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const validationMiddleware = require("../../middleware/validation.middleware");
const requireRole = require("../../middleware/role.middleware");
const objectIdMiddleware = require("../../middleware/objectId.middleware");

const adminOnly = [authMiddleware, requireRole("admin")];

router.post("/", ...adminOnly, validationMiddleware, bloodstockController.createBloodStock);

router.get("/", authMiddleware, bloodstockController.getAllBloodStock);

router.get("/blood-group/:bloodGroup", authMiddleware, bloodstockController.getBloodStockByGroup);

router.get("/:id", authMiddleware, objectIdMiddleware, bloodstockController.getBloodStockById);

router.put("/:id", ...adminOnly, objectIdMiddleware, validationMiddleware, bloodstockController.updateBloodStock);

router.delete("/:id", ...adminOnly, objectIdMiddleware, bloodstockController.deleteBloodStock);

module.exports = router;