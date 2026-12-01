
const BloodStock = require("./bloodStock.model");

const fail = (message, statusCode) => {
    throw Object.assign(new Error(message), { statusCode });
};

const validateBloodGroup = (bloodGroup) => {
    if (!BloodStock.schema.path("bloodGroup").enumValues.includes(bloodGroup)) {
        fail("Invalid blood group", 400);
    }
};

const findUniqueGroup = async (bloodGroup, session) => {
    const query = BloodStock.find({ bloodGroup }).select("+stockKey");
    if (session) query.session(session);
    const records = await query;

    if (records.length > 1) {
        fail(`Multiple blood stock records exist for ${bloodGroup}; reconcile them before changing stock`, 409);
    }

    return records[0] || null;
};

const createBloodStock = async (stockData) => {
    validateBloodGroup(stockData.bloodGroup);
    if (stockData.availableUnits !== undefined && stockData.availableUnits !== 0) {
        fail("Blood stock units can only be added through a completed donation", 403);
    }

    const existing = await findUniqueGroup(stockData.bloodGroup);
    if (existing) fail(`Blood stock for ${stockData.bloodGroup} already exists`, 409);

    const bloodStock = await BloodStock.create({
        bloodGroup: stockData.bloodGroup,
        availableUnits: 0,
        stockKey: stockData.bloodGroup
    });
    return bloodStock;
};

const getAllBloodStocks = async () => {
    const bloodStocks = await BloodStock.find();
    return bloodStocks;
};

const getBloodStockById = async (stockId) => {
    const bloodStock = await BloodStock.findById(stockId);
    return bloodStock;
};

const updateBloodStock = async (stockId, updateData) => {
    if (Object.prototype.hasOwnProperty.call(updateData, "availableUnits")) {
        fail("Blood stock units can only be changed through the donation workflow", 403);
    }
    fail("Blood stock records can only be changed through the donation workflow", 403);
};

const deleteBloodStock = async (stockId) => {
    fail("Blood stock records cannot be deleted through this API", 403);
};

const getBloodStockByGroup = async (bloodGroup) => {
    validateBloodGroup(bloodGroup);
    return findUniqueGroup(bloodGroup);
};

const changeAvailableUnits = async (bloodGroup, unitDelta, session) => {
    validateBloodGroup(bloodGroup);

    const stock = await findUniqueGroup(bloodGroup, session);
    if (!stock) {
        if (unitDelta < 0) {
            fail(`Blood stock for ${bloodGroup} does not exist; its donation cannot be reversed`, 409);
        }

        const [created] = await BloodStock.create([{
            bloodGroup,
            stockKey: bloodGroup,
            availableUnits: unitDelta,
            lastUpdatedDate: new Date()
        }], { session });
        return created;
    }

    const updatedStock = await BloodStock.findOneAndUpdate(
        {
            _id: stock._id,
            ...(unitDelta < 0 && { availableUnits: { $gte: Math.abs(unitDelta) } })
        },
        {
            $inc: { availableUnits: unitDelta },
            $set: { lastUpdatedDate: new Date(), stockKey: bloodGroup }
        },
        { new: true, runValidators: true, session }
    );

    if (!updatedStock) {
        fail("Insufficient stock to reverse this donation", 409);
    }

    return updatedStock;
};

module.exports = {
    createBloodStock,
    getAllBloodStocks,
    getBloodStockById,
    updateBloodStock,
    deleteBloodStock,
    getBloodStockByGroup,
    changeAvailableUnits
};
