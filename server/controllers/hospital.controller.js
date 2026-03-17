const hospitalService = require("../services/hospital.service");

// CREATE
exports.createHospital = async (req, res, next) => {
    try {
        const hospital = await hospitalService.createHospital(req.body);
        res.status(201).json({ success: true, data: hospital });
    } catch (error) {
        next(error);
    }
};

// READ
exports.getHospitals = async (req, res, next) => {
    try {
        const hospitals = await hospitalService.getAllHospitals();
        res.json({ success: true, data: hospitals });
    } catch (error) {
        next(error);
    }
};

// UPDATE
exports.updateHospital = async (req, res, next) => {
    try {
        const hospital = await hospitalService.updateHospital(req.params.id, req.body);
        res.json({ success: true, data: hospital });
    } catch (error) {
        next(error);
    }
};

// DELETE
exports.deleteHospital = async (req, res, next) => {
    try {
        await hospitalService.deleteHospital(req.params.id);
        res.json({ success: true, message: "Deleted successfully" });
    } catch (error) {
        next(error);
    }
};

// NEARBY
exports.findNearby = async (req, res, next) => {
    try {
        const { lng, lat } = req.query;
        const hospitals = await hospitalService.findNearbyHospitals(lng, lat);
        res.json({ success: true, data: hospitals });
    } catch (error) {
        next(error);
    }
};

// ICU FILTER
exports.availableICU = async (req, res, next) => {
    try {
        const hospitals = await hospitalService.getAvailableICU();
        res.json({ success: true, data: hospitals });
    } catch (error) {
        next(error);
    }
};

// GET SINGLE
exports.getHospital = async (req, res, next) => {
    try {
        const hospital = await hospitalService.getHospitalById(req.params.id);

        if (!hospital) {
            return res.status(404).json({
                success: false,
                message: "Hospital not found"
            });
        }

        res.json({ success: true, data: hospital });
    } catch (error) {
        next(error);
    }
};
