
const express = require("express");
const router = express.Router();

const bloodRequestController = require("./bloodRequest.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const requireRole = require("../../middleware/role.middleware");
const objectIdMiddleware = require("../../middleware/objectId.middleware");
const validationMiddleware = require("../../middleware/validation.middleware");

const adminOnly = [authMiddleware, requireRole("admin")];
const donorOnly = [authMiddleware, requireRole("donor")];
const recipientOnly = [authMiddleware, requireRole("recipient")];
const adminOrRecipient = [authMiddleware, requireRole("admin", "recipient")];

// Admin and Recipient can create blood requests
router.post(
    "/",
    ...adminOrRecipient,
    validationMiddleware,
    bloodRequestController.createBloodRequest
);

// Admin can view all requests
router.get("/", ...adminOnly, bloodRequestController.getAllBloodRequests);

// Donor can view available requests
router.get(
    "/available",
    ...donorOnly,
    bloodRequestController.getAvailableBloodRequests
);

// Recipient can view their own requests
router.get(
    "/my-requests",
    ...recipientOnly,
    bloodRequestController.getMyBloodRequests
);

// Admin can view, update and delete individual requests
router.get(
    "/:id",
    ...adminOnly,
    objectIdMiddleware,
    bloodRequestController.getBloodRequestById
);

router.put(
    "/:id",
    ...adminOnly,
    objectIdMiddleware,
    validationMiddleware,
    bloodRequestController.updateBloodRequest
);

router.delete(
    "/:id",
    ...adminOnly,
    objectIdMiddleware,
    bloodRequestController.deleteBloodRequest
);

module.exports = router;
