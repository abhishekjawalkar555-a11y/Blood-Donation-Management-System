const mongoose = require("mongoose");

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const statuses = ["Pending", "Approved", "Rejected", "Fulfilled"];

const bloodRequestSchema = new mongoose.Schema({
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Recipient",
        required: true
    },
    bloodGroup: {
        type: String,
        required: true,
        enum: bloodGroups
    },
    requestedUnits: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: "Requested units must be a whole number"
        }
    },
    status: {
        type: String,
        enum: statuses,
        default: "Pending"
    }
}, {
    timestamps: true
});

const BloodRequest = mongoose.model("BloodRequest", bloodRequestSchema);

module.exports = BloodRequest;
