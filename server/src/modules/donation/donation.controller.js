const donationService = require("./donation.service");

const createDonation = async (req, res, next) => {
    try {
        const donation = await donationService.createDonation(req.body);
        return res.status(201).json({
            success: true,
            message: "Donation recorded with Pending status",
            data: donation
        });
    } catch (error) {
        return next(error);
    }
};

const getAllDonations = async (req, res, next) => {
    try {
        const donations = await donationService.getAllDonations();
        return res.status(200).json({
            success: true,
            data: donations
        });
    } catch (error) {
        return next(error);
    }
};

const getDonationById = async (req, res, next) => {
    try {
        const donation = await donationService.getDonationById(req.params.id);
        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: donation
        });
    } catch (error) {
        return next(error);
    }
};

const updateDonationStatus = async (req, res, next) => {
    try {
        const donation = await donationService.updateDonationStatus(
            req.params.id,
            req.body.status
        );
        return res.status(200).json({
            success: true,
            message: "Donation status updated successfully",
            data: donation
        });
    } catch (error) {
        return next(error);
    }
};

const getMyDonations = async (req, res, next) => {
    try {
        const donations = await donationService.getDonationsByDonorId(
            req.user.id
        );

        return res.status(200).json({
            success: true,
            data: donations
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createDonation,
    getAllDonations,
    getDonationById,
    getMyDonations,
    updateDonationStatus
};