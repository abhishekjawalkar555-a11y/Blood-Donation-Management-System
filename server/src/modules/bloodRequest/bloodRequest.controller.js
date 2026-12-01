
const bloodRequestService = require("./bloodRequest.service");

const createBloodRequest = async (req, res, next) => {
    try {
        const requestData = { ...req.body };

        // Always use the logged-in recipient's ID
        if (req.user.role === "recipient") {
            requestData.recipientId = req.user.id;
        }

        const bloodRequest = await bloodRequestService.createBloodRequest(requestData);

        return res.status(201).json({
            success: true,
            message: "Blood request created successfully",
            data: bloodRequest
        });
    } catch (error) {
        return next(error);
    }
};

const getAllBloodRequests = async (req, res, next) => {
    try {
        const bloodRequests = await bloodRequestService.getAllBloodRequests();

        return res.status(200).json({
            success: true,
            message: "Blood requests fetched successfully",
            data: bloodRequests
        });
    } catch (error) {
        return next(error);
    }
};

const getBloodRequestById = async (req, res, next) => {
    try {
        const bloodRequest = await bloodRequestService.getBloodRequestById(req.params.id);

        if (!bloodRequest) {
            return res.status(404).json({
                success: false,
                message: "Blood request not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blood request fetched successfully",
            data: bloodRequest
        });
    } catch (error) {
        return next(error);
    }
};

const updateBloodRequest = async (req, res, next) => {
    try {
        const bloodRequest = await bloodRequestService.updateBloodRequest(req.params.id, req.body);

        if (!bloodRequest) {
            return res.status(404).json({
                success: false,
                message: "Blood request not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blood request updated successfully",
            data: bloodRequest
        });
    } catch (error) {
        return next(error);
    }
};

const deleteBloodRequest = async (req, res, next) => {
    try {
        const bloodRequest = await bloodRequestService.deleteBloodRequest(req.params.id);

        if (!bloodRequest) {
            return res.status(404).json({
                success: false,
                message: "Blood request not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blood request deleted successfully",
            data: bloodRequest
        });
    } catch (error) {
        return next(error);
    }
};

const getAvailableBloodRequests = async (req, res, next) => {
    try {
        const bloodRequests = await bloodRequestService.getAvailableBloodRequests();

        return res.status(200).json({
            success: true,
            message: "Available blood requests fetched successfully",
            data: bloodRequests
        });
    } catch (error) {
        return next(error);
    }
};

const getMyBloodRequests = async (req, res, next) => {
    try {
        const bloodRequests = await bloodRequestService.getBloodRequestsByRecipientId(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Your blood requests fetched successfully",
            data: bloodRequests
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createBloodRequest,
    getAllBloodRequests,
    getBloodRequestById,
    getAvailableBloodRequests,
    getMyBloodRequests,
    updateBloodRequest,
    deleteBloodRequest
};
