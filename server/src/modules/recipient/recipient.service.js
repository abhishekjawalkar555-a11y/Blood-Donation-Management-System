const Recipient = require("./recipient.model");
const bcrypt = require("bcryptjs");

const fail = (message, statusCode) => {
    throw Object.assign(new Error(message), { statusCode });
};

const normalizeRecipientData = (recipientData) => ({
    ...recipientData,
    ...(typeof recipientData.email === "string" && { email: recipientData.email.trim().toLowerCase() }),
    ...(typeof recipientData.phone === "string" && {
        phone: recipientData.phone.trim().replace(/[\s().-]/g, "")
    }),
    ...(recipientData.gender === "other" && { gender: "Other" })
});

const createRecipient = async (recipientData) => {
    if (typeof recipientData.password !== "string" || recipientData.password.length < 6) {
        fail("Password must be at least 6 characters long", 400);
    }

    const normalizedData = normalizeRecipientData(recipientData);
    const hashedPassword = await bcrypt.hash(normalizedData.password, 10);
    const newRecipient = await Recipient.create({
        ...normalizedData,
        password: hashedPassword
    });

    return newRecipient;
};

const getAllRecipients = async () => {
    const recipients = await Recipient.find();
    return recipients;
};

const getRecipientByID = async (recipientId) => {
    const recipient = await Recipient.findById(recipientId);
    return recipient;
};

const updateRecipient = async (recipientId, updateData) => {
    const allowedFields = ["name", "age", "gender", "bloodGroup", "phone", "email", "address"];
    const hasDisallowedField = Object.keys(updateData).some(
        (field) => !allowedFields.includes(field)
    );

    if (hasDisallowedField) {
        fail("Password and protected fields cannot be updated through this endpoint", 400);
    }

    const recipient = await Recipient.findByIdAndUpdate(recipientId, normalizeRecipientData(updateData), {
        new: true,
        runValidators: true
    });

    return recipient;
};

const deleteRecipient = async (recipientId) => {
    const recipient = await Recipient.findByIdAndDelete(recipientId);
    return recipient;
};

const getRecipientsByBloodGroup = async (bloodGroup) => {
    if (!Recipient.schema.path("bloodGroup").enumValues.includes(bloodGroup)) {
        fail("Invalid blood group", 400);
    }

    const recipients = await Recipient.find({ bloodGroup });
    return recipients;
};

module.exports = {
    createRecipient,
    getAllRecipients,
    getRecipientByID,
    updateRecipient,
    deleteRecipient,
    getRecipientsByBloodGroup
};