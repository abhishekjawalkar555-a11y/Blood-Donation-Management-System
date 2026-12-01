
const mongoose = require("mongoose");

const bloodStockSchema = new mongoose.Schema({
    bloodGroup: {
        type: String,
        required: true,
        enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
    },
    stockKey: {
        type: String,
        select: false
    },
    availableUnits: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
        validate: {
            validator: Number.isInteger,
            message: "Available units must be a whole number"
        }
    },
    lastUpdatedDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

bloodStockSchema.index({ stockKey: 1 }, { unique: true, sparse: true });

const BloodStock = mongoose.model("BloodStock", bloodStockSchema);

module.exports = BloodStock;
