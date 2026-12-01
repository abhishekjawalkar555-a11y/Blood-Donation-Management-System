const recipientService = require("./recipient.service");

const safeRecipientData = (recipient) => {
    const recipientData = recipient.toObject();
    delete recipientData.password;
    return recipientData;
};

const createRecipient = async (req, res, next) => {
    try {
        if (typeof req.body.password !== "string" || req.body.password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long"
            });
        }

        const recipient = await recipientService.createRecipient(req.body);
        return res.status(201).json({
            success: true,
            message: "recipient created successfully!",
            data: {
                id: recipient._id,
                name: recipient.name,
                bloodGroup: recipient.bloodGroup
            }
        });
    } catch (error) {
        return next(error);
    }
};

const getAllRecipients = async (req, res, next) => {
    try {
        const recipients = await recipientService.getAllRecipients();
        return res.status(200).json({
            success: true,
            message: "all recipients fetched successfully!",
            data: recipients.map(safeRecipientData)
        });
    } catch (error) {
        return next(error);
    }
};

const getRecipientById = async (req, res, next) => {
    try {
        const recipient = await recipientService.getRecipientByID(req.params.id);
        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: "recipient not found!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "recipient fetched successfully!",
            data: safeRecipientData(recipient)
        });
    } catch (error) {
        return next(error);
    }
};

const updateRecipient = async (req, res, next) => {
    try {
        const recipient = await recipientService.updateRecipient(req.params.id, req.body);
        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: "recipient not found!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "recipient updated successfully!",
            data: safeRecipientData(recipient)
        });
    } catch (error) {
        return next(error);
    }
};

const deleteRecipient = async (req, res, next) => {
    try {
        const recipient = await recipientService.deleteRecipient(req.params.id);
        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: "recipient not found!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "recipient deleted successfully!",
            data: safeRecipientData(recipient)
        });
    } catch (error) {
        return next(error);
    }
};

const getRecipientsByBloodGroup = async (req, res, next) => {
    try {
        const recipients = await recipientService.getRecipientsByBloodGroup(req.params.bloodGroup);
        return res.status(200).json({
            success: true,
            message: "recipient fetched successfully!",
            data: recipients.map(safeRecipientData)
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createRecipient,
    getAllRecipients,
    getRecipientById,
    updateRecipient,
    deleteRecipient,
    getRecipientsByBloodGroup
};