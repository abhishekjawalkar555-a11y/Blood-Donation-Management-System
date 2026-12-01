const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const Donation = require("./donation.model");
const Donor = require("../donor/donor.model");
const bloodStockService = require("../bloodstock/bloodStock.service");

const fail = (message, statusCode) => {
    throw Object.assign(new Error(message), { statusCode });
};

const createDonation = async (donationData) => {
    if (!mongoose.Types.ObjectId.isValid(donationData.donorId)) {
        fail("A valid donor ID is required", 400);
    }

    const donor = await Donor.findById(donationData.donorId);
    if (!donor) fail("Donor not found", 404);

    if (donationData.bloodGroup && donationData.bloodGroup !== donor.bloodGroup) {
        fail("Donation blood group must match the donor's registered blood group", 400);
    }

    const donation = await Donation.create({
        donorId: donor._id,
        bloodGroup: donor.bloodGroup,
        donationDate: donationData.donationDate,
        donatedUnits: donationData.donatedUnits,
        status: "Pending",
        notes: donationData.notes
    });

    return donation;
};

const getAllDonations = async () =>
    Donation.find()
        .populate("donorId", "name email phone")
        .sort({ createdAt: -1 });

const getDonationById = async (donationId) => Donation.findById(donationId);

const isTransactionUnavailable = (error) => {
    const message = error.message || "";
    return [20, 303, 40573].includes(error.code) ||
        /Transaction numbers are only allowed|replica set|mongos/i.test(message);
};

const updateDonorLastDonationDate = async (donorId) => {
    const [latestCompletedDonation, donor] = await Promise.all([
        Donation.findOne({
            donorId,
            status: "Completed",
            stockContributionApplied: true
        })
            .select("+stockContributionApplied")
            .sort({ donationDate: -1 }),
        Donor.findById(donorId).select("_id")
    ]);

    if (donor) {
        await Donor.updateOne(
            { _id: donorId },
            { $set: { lastDonationDate: latestCompletedDonation?.donationDate || null } }
        );
    }
};

const updateDonationStatusWithoutTransaction = async (donationId, nextStatus) => {
    const lockToken = randomUUID();
    const donation = await Donation.findOneAndUpdate(
        { _id: donationId, statusUpdateToken: { $exists: false } },
        { $set: { statusUpdateToken: lockToken } },
        { new: true }
    ).select("+stockContributionApplied +stockContributionReversed");

    if (!donation) {
        const exists = await Donation.exists({ _id: donationId });
        if (!exists) fail("Donation not found", 404);
        fail("This donation is already being updated", 409);
    }

    let stockDelta = 0;
    let stockChanged = false;
    let donationUpdated = false;

    try {
        if (donation.status !== nextStatus) {
            if (nextStatus === "Completed") {
                if (donation.stockContributionReversed) {
                    fail("A reversed donation cannot be completed again", 409);
                }
                if (!donation.stockContributionApplied) {
                    stockDelta = donation.donatedUnits;
                }
            } else if (donation.status === "Completed" && donation.stockContributionApplied) {
                stockDelta = -donation.donatedUnits;
            }

            if (stockDelta !== 0) {
                await bloodStockService.changeAvailableUnits(donation.bloodGroup, stockDelta);
                stockChanged = true;
            }

            const stockContributionApplied = nextStatus === "Completed"
                ? donation.stockContributionApplied || stockDelta > 0
                : donation.status === "Completed"
                    ? false
                    : donation.stockContributionApplied;
            const stockContributionReversed = donation.stockContributionReversed ||
                (donation.status === "Completed" && nextStatus !== "Completed" && stockDelta < 0);

            const result = await Donation.updateOne(
                { _id: donation._id, statusUpdateToken: lockToken },
                {
                    $set: {
                        status: nextStatus,
                        stockContributionApplied,
                        stockContributionReversed
                    }
                }
            );
            if (result.modifiedCount !== 1) {
                fail("Donation status could not be updated", 409);
            }
            donationUpdated = true;
        }

        await updateDonorLastDonationDate(donation.donorId);

        const result = await Donation.updateOne(
            { _id: donation._id, statusUpdateToken: lockToken },
            { $unset: { statusUpdateToken: 1 } }
        );
        if (result.modifiedCount !== 1) {
            fail("Donation status was updated, but its update lock could not be released", 500);
        }

        return Donation.findById(donation._id)
            .select("+stockContributionApplied +stockContributionReversed");
    } catch (error) {
        if (stockChanged && !donationUpdated) {
            try {
                await bloodStockService.changeAvailableUnits(donation.bloodGroup, -stockDelta);
            } catch (rollbackError) {
                console.error("Failed to roll back blood stock after donation status update failed:", rollbackError);
                fail("Donation status update failed and blood stock rollback also failed; manual reconciliation is required", 500);
            }
        }

        if (!donationUpdated) {
            const unlockResult = await Donation.updateOne(
                { _id: donation._id, statusUpdateToken: lockToken },
                { $unset: { statusUpdateToken: 1 } }
            );
            if (unlockResult.modifiedCount !== 1) {
                console.error(`Could not release the update lock for donation ${donation._id}`);
            }
        } else {
            await Donation.updateOne(
                { _id: donation._id, statusUpdateToken: lockToken },
                { $unset: { statusUpdateToken: 1 } }
            );
        }

        throw error;
    }
};

const updateDonationStatus = async (donationId, nextStatus) => {
    if (!["Pending", "Completed", "Rejected"].includes(nextStatus)) {
        fail("Status must be Pending, Completed, or Rejected", 400);
    }

    const session = await mongoose.startSession();
    let updatedDonation;

    try {
        await session.withTransaction(async () => {
            const donation = await Donation.findById(donationId)
                .select("+stockContributionApplied +stockContributionReversed")
                .session(session);

            if (!donation) fail("Donation not found", 404);

            if (donation.status === nextStatus) {
                updatedDonation = donation;
                return;
            }

            if (nextStatus === "Completed") {
                if (donation.stockContributionReversed) {
                    fail("A reversed donation cannot be completed again", 409);
                }

                if (!donation.stockContributionApplied) {
                    await bloodStockService.changeAvailableUnits(
                        donation.bloodGroup,
                        donation.donatedUnits,
                        session
                    );
                    donation.stockContributionApplied = true;
                }
            } else if (donation.status === "Completed" && donation.stockContributionApplied) {
                await bloodStockService.changeAvailableUnits(
                    donation.bloodGroup,
                    -donation.donatedUnits,
                    session
                );
                donation.stockContributionApplied = false;
                donation.stockContributionReversed = true;
            }

            donation.status = nextStatus;
            await donation.save({ session });

            const donor = await Donor.findById(donation.donorId).session(session);
            if (donor) {
                const latestCompletedDonation = await Donation.findOne({
                    donorId: donation.donorId,
                    status: "Completed",
                    stockContributionApplied: true,
                    _id: { $ne: donation._id }
                })
                    .select("+stockContributionApplied")
                    .sort({ donationDate: -1 })
                    .session(session);

                let lastDonationDate = latestCompletedDonation
                    ? latestCompletedDonation.donationDate
                    : null;
                if (
                    donation.status === "Completed" &&
                    (!lastDonationDate || donation.donationDate > lastDonationDate)
                ) {
                    lastDonationDate = donation.donationDate;
                }
                donor.lastDonationDate = lastDonationDate;
                await donor.save({ session });
            }

            updatedDonation = donation;
        });
    } catch (error) {
        if (isTransactionUnavailable(error)) {
            return await updateDonationStatusWithoutTransaction(donationId, nextStatus);
        }
        throw error;
    } finally {
        await session.endSession();
    }

    return updatedDonation;
};

const getDonationsByDonorId = async (donorId) => {
    return Donation.find({ donorId }).sort({ donationDate: -1 });
};

module.exports = {
    createDonation,
    getAllDonations,
    getDonationById,
    getDonationsByDonorId,
    updateDonationStatus
};