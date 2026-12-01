const bloodstockService = require("./bloodStock.service");

const createBloodStock = async (req, res, next) => {
    try {
        const bloodStock = await bloodstockService.createBloodStock(req.body);

        res.status(201).json({
            success: true,
            message: "Blood stock created successfully",
            data: bloodStock
        });
    } catch (error) {
        next(error);
    }
};

const getAllBloodStock = async (req, res, next) => {
    try {
        const bloodStock = await bloodstockService.getAllBloodStocks();

        res.status(200).json({
            success: true,
            data: bloodStock
        });
    } catch (error) {
        next(error);
    }
};

const getBloodStockById = async (req, res, next) => {
    try {
        const bloodStock = await bloodstockService.getBloodStockById(req.params.id);

        if (!bloodStock) {
            return res.status(404).json({
                success: false,
                message: "Blood stock not found"
            });
        }

        res.status(200).json({
            success: true,
            data: bloodStock
        });
    } catch (error) {
        next(error);
    }
};

const updateBloodStock = async (req, res, next) => {
    try {
        const bloodStock = await bloodstockService.updateBloodStock(
            req.params.id,
            req.body
        );

        if (!bloodStock) {
            return res.status(404).json({
                success: false,
                message: "Blood stock not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Blood stock updated successfully",
            data: bloodStock
        });
    } catch (error) {
        next(error);
    }
};

const deleteBloodStock = async (req, res, next) => {
    try {
        const bloodStock = await bloodstockService.deleteBloodStock(req.params.id);

        if (!bloodStock) {
            return res.status(404).json({
                success: false,
                message: "Blood stock not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Blood stock deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

const getBloodStockByGroup = async (req, res, next) => {
    try {
        const bloodStock = await bloodstockService.getBloodStockByGroup(
            req.params.bloodGroup
        );

        if (!bloodStock) {
            return res.status(404).json({
                success: false,
                message: "Blood stock for this blood group not found"
            });
        }

        res.status(200).json({
            success: true,
            data: bloodStock
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createBloodStock,
    getAllBloodStock,
    getBloodStockById,
    updateBloodStock,
    deleteBloodStock,
    getBloodStockByGroup
};