
const BloodRequest = require("./bloodRequest.model");
const Recipient = require("../recipient/recipient.model");

const createBloodRequest = async (requestData) => {
    if (!requestData.recipientId) {
        throw Object.assign(new Error("Recipient ID is required"), { statusCode: 400 });
    }

    const recipient = await Recipient.findById(requestData.recipientId);
    if (!recipient) {
        throw Object.assign(new Error("Recipient not found"), { statusCode: 404 });
    }

    const bloodRequest = await BloodRequest.create(requestData);
    return bloodRequest;
};

const getAllBloodRequests = async () => {
    const bloodRequests = await BloodRequest.find();
    return bloodRequests;
};

const getBloodRequestById = async (requestId) => {
    const bloodRequest = await BloodRequest.findById(requestId);
    return bloodRequest;
};

// Fetch requests belonging to a particular recipient
const getBloodRequestsByRecipientId = async (recipientId) => {
    return BloodRequest.find({ recipientId }).sort({ createdAt: -1 });
};

const updateBloodRequest = async (requestId, updateData) => {
    if (updateData.recipientId) {
        const recipient = await Recipient.findById(updateData.recipientId);
        if (!recipient) {
            throw Object.assign(new Error("Recipient not found"), { statusCode: 404 });
        }
    }

    const bloodRequest = await BloodRequest.findByIdAndUpdate(
        requestId,
        updateData,
        { new: true, runValidators: true }
    );

    return bloodRequest;
};

const deleteBloodRequest = async (requestId) => {
    const bloodRequest = await BloodRequest.findByIdAndDelete(requestId);
    return bloodRequest;
};

const getAvailableBloodRequests = async () => {
    return BloodRequest.find({
        status: { $in: ["Pending", "Approved"] }
    }).sort({ createdAt: -1 });
};

module.exports = {
    createBloodRequest,
    getAllBloodRequests,
    getBloodRequestById,
    getBloodRequestsByRecipientId,
    getAvailableBloodRequests,
    updateBloodRequest,
    deleteBloodRequest
};
