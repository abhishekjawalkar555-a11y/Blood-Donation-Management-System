
const donorService = require("./donor.service");

const safeDonorData = (donor) => {
    const donorData = donor.toObject();
    delete donorData.password;
    return donorData;
};

const createDonor = async (req, res, next) => {
    try {
        if (typeof req.body.password !== "string" || req.body.password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long"
            });
        }

        const donor = await donorService.createDonor(req.body);

        res.status(201).json({
            success: true,
            message: "Donor registered successfully",
            data: safeDonorData(donor)
        });
    } catch (error) {
        next(error);
    }
};


const getAllDonors = async (req, res, next) => {
    try {
        const donors = await donorService.getAllDonors();

        res.status(200).json({
            success: true,
            message: "Donors fetched successfully",
            data: donors.map(safeDonorData)
        });
    } catch (error) {
        next(error);
    }
};


const getDonorById = async (req, res, next) => {
    try {
        if (req.user.role === "donor" && String(req.user.id) !== req.params.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this donor"
            });
        }

        const donor = await donorService.getDonorById(req.params.id);

        if (!donor) {
            return res.status(404).json({
                success: false,
                message: "Donor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Donor fetched successfully",
            data: safeDonorData(donor)
        });
    } catch (error) {
        next(error);
    }
};


const updateDonor = async (req, res, next) => {
    try {
        if (req.user.role === "donor" && String(req.user.id) !== req.params.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this donor"
            });
        }

        const donor = await donorService.updateDonor(
            req.params.id,
            req.body,
            req.user.role
        );

        if (!donor) {
            return res.status(404).json({
                success: false,
                message: "Donor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Donor updated successfully",
            data: safeDonorData(donor)
        });
    } catch (error) {
        next(error);
    }
};


const deleteDonor = async (req, res, next) => {
    try {
        const donor = await donorService.deleteDonor(req.params.id);

        if (!donor) {
            return res.status(404).json({
                success: false,
                message: "Donor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Donor deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};


const getDonorsByBloodGroup = async (req, res, next) => {
    try {
        const donors = await donorService.getDonorsByBloodGroup(
            req.params.bloodGroup
        );

        res.status(200).json({
            success: true,
            message: "Donors fetched successfully",
            data: donors.map(safeDonorData)
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createDonor,
    getAllDonors,
    getDonorById,
    updateDonor,
    deleteDonor,
    getDonorsByBloodGroup
};
