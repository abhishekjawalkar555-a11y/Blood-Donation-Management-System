
const express = require("express");
const router = express.Router();

const donorController = require("./donor.controller");

const authMiddleware = require("../../middleware/auth.middleware");
const validationMiddleware = require("../../middleware/validation.middleware");
const objectIdMiddleware = require("../../middleware/objectId.middleware");
const requireRole = require("../../middleware/role.middleware");

const adminOnly = [authMiddleware, requireRole("admin")];
const donorOrAdmin = [authMiddleware, requireRole("admin", "donor")];


router.post(
    "/",
    validationMiddleware,
    donorController.createDonor
);


router.get(
    "/",
    ...adminOnly,
    donorController.getAllDonors
);


router.get(
    "/blood-group/:bloodGroup",
    ...adminOnly,
    donorController.getDonorsByBloodGroup
);


router.get(
    "/:id",
    ...donorOrAdmin,
    objectIdMiddleware,
    donorController.getDonorById
);


router.put(
    "/:id",
    ...donorOrAdmin,
    objectIdMiddleware,
    validationMiddleware,
    donorController.updateDonor
);


router.delete(
    "/:id",
    ...adminOnly,
    objectIdMiddleware,
    donorController.deleteDonor
);

module.exports = router;
