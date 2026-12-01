const express = require("express");
const cors = require("cors");

const app = express();

const notFoundMiddleware = require("./src/middleware/notFound.middleware");
const errorMiddleware = require("./src/middleware/error.middleware");

const authRoutes = require("./src/modules/auth/auth.routes");
const adminRoutes = require("./src/modules/admin/admin.routes");
const donorRoutes = require("./src/modules/donor/donor.routes");
const recipientRoutes = require("./src/modules/recipient/recipient.routes");
const bloodBankRoutes = require("./src/modules/bloodbank/bloodbank.routes");
const bloodRequestRoutes = require("./src/modules/bloodRequest/bloodRequest.routes");
const bloodstockRoutes = require("./src/modules/bloodstock/bloodStock.routes");
const donationRoutes = require("./src/modules/donation/donation.routes");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.send("Blood Donation Management System API running");
});

app.use("/api/auth", authRoutes);
app.use("/api/admins", adminRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/recipients", recipientRoutes);
app.use("/api/blood-banks", bloodBankRoutes);
app.use("/api/blood-requests", bloodRequestRoutes);
app.use("/api/blood-stock", bloodstockRoutes);
app.use("/api/donations", donationRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;