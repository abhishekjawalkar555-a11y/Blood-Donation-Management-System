
const Donor = require("./donor.model");
const bcrypt = require("bcryptjs");

const fail = (message, statusCode) => {
    throw Object.assign(new Error(message), { statusCode });
};

const normalizeDonorData = (donorData) => ({
    ...donorData,
    ...(typeof donorData.email === "string" && { email: donorData.email.trim().toLowerCase() }),
    ...(typeof donorData.phone === "string" && {
        phone: donorData.phone.trim().replace(/[\s().-]/g, "")
    })
});

const createDonor = async (donorData) => {
    if (donorData.lastDonationDate !== undefined) {
        fail("lastDonationDate is managed by the donation workflow", 400);
    }

    if (typeof donorData.password !== "string" || donorData.password.length < 6) {
        fail("Password must be at least 6 characters long", 400);
    }

    const normalizedData = normalizeDonorData(donorData);
    const hashedPassword = await bcrypt.hash(normalizedData.password, 10);

    const donor = await Donor.create({
        name: normalizedData.name,
        age: normalizedData.age,
        gender: normalizedData.gender,
        bloodGroup: normalizedData.bloodGroup,
        phone: normalizedData.phone,
        email: normalizedData.email,
        password: hashedPassword,
        address: normalizedData.address,
        availability: normalizedData.availability
    });

    return donor;
};


const getAllDonors = async () => {
    const donors = await Donor.find();
    return donors;
};


const getDonorById = async (donorId) => {
    const donor = await Donor.findById(donorId);
    return donor;
};


const updateDonor = async (donorId, updateData, userRole) => {
    if (Object.prototype.hasOwnProperty.call(updateData, "lastDonationDate")) {
        fail("lastDonationDate is managed by the donation workflow", 400);
    }

    if (Object.prototype.hasOwnProperty.call(updateData, "password")) {
        fail("Password cannot be changed through this endpoint", 400);
    }

    const allowedFields = userRole === "admin"
        ? ["name", "age", "gender", "bloodGroup", "phone", "email", "address", "availability"]
        : ["name", "age", "gender", "bloodGroup", "phone", "address", "availability"];

    const hasDisallowedField = Object.keys(updateData).some(
        (field) => !allowedFields.includes(field)
    );

    if (hasDisallowedField) {
        if (userRole === "donor") {
            fail("Donors can update only their profile details", 403);
        }

        fail("The request contains a field that cannot be updated", 400);
    }

    const donor = await Donor.findByIdAndUpdate(
        donorId,
        normalizeDonorData(updateData),
        {
            new: true,
            runValidators: true
        }
    );

    return donor;
};


const deleteDonor = async (donorId) => {
    const donor = await Donor.findByIdAndDelete(donorId);
    return donor;
};


const getDonorsByBloodGroup = async (bloodGroup) => {
    if (!Donor.schema.path("bloodGroup").enumValues.includes(bloodGroup)) {
        fail("Invalid blood group", 400);
    }

    const donors = await Donor.find({
        bloodGroup: bloodGroup,
        availability: true
    });

    return donors;
};

module.exports = {
    createDonor,
    getAllDonors,
    getDonorById,
    updateDonor,
    deleteDonor,
    getDonorsByBloodGroup
};
