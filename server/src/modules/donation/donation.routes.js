const express = require("express");
const router = express.Router();

const donationController = require("./donation.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const requireRole = require("../../middleware/role.middleware");
const validationMiddleware = require("../../middleware/validation.middleware");
const objectIdMiddleware = require("../../middleware/objectId.middleware");

const adminOnly = [authMiddleware, requireRole("admin")];
const donorOnly = [authMiddleware, requireRole("donor")];

// Donor routes
router.get(
    "/my-donations",
    ...donorOnly,
    donationController.getMyDonations
);

// Admin routes
router.post("/", ...adminOnly, validationMiddleware, donationController.createDonation);
router.get("/", ...adminOnly, donationController.getAllDonations);
router.get("/:id", ...adminOnly, objectIdMiddleware, donationController.getDonationById);
router.patch(
    "/:id/status",
    ...adminOnly,
    objectIdMiddleware,
    validationMiddleware,
    donationController.updateDonationStatus
);

module.exports = router;