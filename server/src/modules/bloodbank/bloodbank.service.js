const BloodBank = require("./bloodbank.model");

const createBloodBank = async (bloodBankData) => {
    const bloodBank = await BloodBank.create(bloodBankData);
    return bloodBank;
};

const getAllBloodBanks = async () => {
    const bloodBanks = await BloodBank.find();
    return bloodBanks;
};

const getBloodBankById = async (bloodBankId) => {
    const bloodBank = await BloodBank.findById(bloodBankId);
    return bloodBank;
};

const updateBloodBank = async (bloodBankId, updateData) => {
    const bloodBank = await BloodBank.findByIdAndUpdate(
        bloodBankId,
        updateData,
        { new: true, runValidators: true }
    );
    return bloodBank;
};

const deleteBloodBank = async (bloodBankId) => {
    const bloodBank = await BloodBank.findByIdAndDelete(bloodBankId);
    return bloodBank;
};

module.exports = {
    createBloodBank,
    getAllBloodBanks,
    getBloodBankById,
    updateBloodBank,
    deleteBloodBank
};