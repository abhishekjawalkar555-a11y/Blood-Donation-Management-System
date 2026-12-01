
const mongoose = require("mongoose");

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normalizePhone = (value) => typeof value === "string"
    ? value.trim().replace(/[\s().-]/g, "")
    : value;

const donorSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    age: {
        type: Number,
        required: true,
        min: 18,
        max: 120,
        validate: {
            validator: Number.isInteger,
            message: "Age must be a whole number"
        }
    },

    gender: {
        type: String,
        required: true,
        enum: ["Male", "Female", "Other"]
    },

    bloodGroup: {
        type: String,
        required: true,
        enum: bloodGroups
    },

    phone: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        set: normalizePhone,
        match: [/^\+?[1-9]\d{7,14}$/, "Enter a valid phone number"]
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [emailPattern, "Enter a valid email address"]
    },

    password: {
        type: String,
        required: function () {
            return this.isNew;
        },
        minlength: 6,
        select: false
    },

    address: {
        type: String,
        required: true,
        trim: true
    },

    lastDonationDate: {
        type: Date,
        default: null
    },

    availability: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

const Donor = mongoose.model("Donor", donorSchema);

module.exports = Donor;
