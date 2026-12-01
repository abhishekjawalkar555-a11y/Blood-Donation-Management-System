const express = require("express");
const router = express.Router();

const authController = require("./auth.controller");


router.post("/login", authController.loginAdmin);
router.post("/donor/login", authController.loginDonor);
router.post("/recipient/login", authController.loginRecipient);

module.exports = router;