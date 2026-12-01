
const express = require("express");
const router = express.Router();

const recipientController = require("./recipient.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const validationMiddleware = require("../../middleware/validation.middleware");
const requireRole = require("../../middleware/role.middleware");
const objectIdMiddleware = require("../../middleware/objectId.middleware");

const adminOnly = [authMiddleware, requireRole("admin")];
const recipientOnly = [authMiddleware, requireRole("recipient")];

router.post("/", validationMiddleware, recipientController.createRecipient);

router.get("/", ...adminOnly, recipientController.getAllRecipients);

router.get(
    "/blood-group/:bloodGroup",
    ...adminOnly,
    recipientController.getRecipientsByBloodGroup
);

// Recipient can fetch their own profile
router.get(
    "/me",
    ...recipientOnly,
    (req, res, next) => {
        req.params.id = req.user.id;
        next();
    },
    recipientController.getRecipientById
);

router.get("/:id", ...adminOnly, objectIdMiddleware, recipientController.getRecipientById);

router.put("/:id", ...adminOnly, objectIdMiddleware, validationMiddleware, recipientController.updateRecipient);

router.delete("/:id", ...adminOnly, objectIdMiddleware, recipientController.deleteRecipient);

module.exports = router;
