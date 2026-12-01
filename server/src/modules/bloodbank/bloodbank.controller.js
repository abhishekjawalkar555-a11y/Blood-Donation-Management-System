const bloodBankService = require("./bloodbank.service");

const createBloodBank = async (req, res, next) => {
    try {
        const bloodBank = await bloodBankService.createBloodBank(req.body);
        return res.status(201).json({
            success: true,
            message: "Blood bank created successfully",
            data: bloodBank
        });
    } catch (error) {
        return next(error);
    }
};

const getAllBloodBanks = async (req, res, next) => {
    try {
        const bloodBanks = await bloodBankService.getAllBloodBanks();
        return res.status(200).json({
            success: true,
            message: "Blood banks fetched successfully",
            data: bloodBanks
        });
    } catch (error) {
        return next(error);
    }
};

const getBloodBankById = async (req, res, next) => {
    try {
        const bloodBank = await bloodBankService.getBloodBankById(req.params.id);
        if (!bloodBank) {
            return res.status(404).json({
                success: false,
                message: "Blood bank not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blood bank fetched successfully",
            data: bloodBank
        });
    } catch (error) {
        return next(error);
    }
};

const updateBloodBank = async (req, res, next) => {
    try {
        const bloodBank = await bloodBankService.updateBloodBank(req.params.id, req.body);
        if (!bloodBank) {
            return res.status(404).json({
                success: false,
                message: "Blood bank not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blood bank updated successfully",
            data: bloodBank
        });
    } catch (error) {
        return next(error);
    }
};

const deleteBloodBank = async (req, res, next) => {
    try {
        const bloodBank = await bloodBankService.deleteBloodBank(req.params.id);
        if (!bloodBank) {
            return res.status(404).json({
                success: false,
                message: "Blood bank not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blood bank deleted successfully",
            data: bloodBank
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createBloodBank,
    getAllBloodBanks,
    getBloodBankById,
    updateBloodBank,
    deleteBloodBank
};
