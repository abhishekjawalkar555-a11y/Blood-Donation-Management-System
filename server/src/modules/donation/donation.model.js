const mongoose = require("mongoose");

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const statuses = ["Pending", "Completed", "Rejected"];

const donationSchema = new mongoose.Schema({
    donorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Donor",
        required: true,
        index: true
    },
    bloodGroup: {
        type: String,
        required: true,
        enum: bloodGroups
    },
    donationDate: {
        type: Date,
        required: true,
        default: Date.now,
        validate: {
            validator: (value) => value <= new Date(),
            message: "Donation date cannot be in the future"
        }
    },
    donatedUnits: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: "Donated units must be a whole number"
        }
    },
    status: {
        type: String,
        required: true,
        enum: statuses,
        default: "Pending"
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 1000
    },
    stockContributionApplied: {
        type: Boolean,
        default: false,
        select: false
    },
    stockContributionReversed: {
        type: Boolean,
        default: false,
        select: false
    },
    statusUpdateToken: {
        type: String,
        select: false
    }
}, {
    timestamps: true
});

const Donation = mongoose.model("Donation", donationSchema);

module.exports = Donation;
