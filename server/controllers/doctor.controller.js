const doctorService = require("../services/doctor.service");

// CREATE
exports.createDoctor = async (req, res, next) => {
    try {
            // expect: name, specialization, hospital, consultationFee,
        // plus email/password for authentication
        let { email, password, name, hospital, ...rest } = req.body;
        // if client supplied hospital name instead of id, resolve it
        const mongoose = require('mongoose');
        if (hospital && !mongoose.isValidObjectId(hospital)) {
            const Hospital = require('../models/Hospital');
            const found = await Hospital.findOne({ name: hospital });
            if (found) {
                hospital = found._id;
            } else {
                // couldn't resolve string to hospital
                const err = new Error('Hospital not found');
                err.statusCode = 400;
                throw err;
            }
        }
        // ensure hospital is present and valid now
        if (!hospital || !mongoose.isValidObjectId(hospital)) {
            const err = new Error('Invalid hospital specified');
            err.statusCode = 400;
            throw err;
        }
        let doctor = await doctorService.createDoctor({ name, hospital, ...rest });

        if (email && password) {
            // create corresponding user record for login and link it
            const authService = require('../services/auth.service');
            try {
                const user = await authService.register({
                    name,
                    email,
                    password,
                    role: 'doctor'
                });
                // attach user reference to doctor doc if possible
                doctor.user = user._id;
                await doctor.save();
            } catch (err) {
                // if auth creation fails, log but don't break the doctor creation
                console.error('failed to create auth record for doctor', err);
            }
        }

        res.status(201).json({ success: true, data: doctor });
    } catch (error) {
        next(error);
    }
};

// GET ALL
exports.getDoctors = async (req, res, next) => {
    try {
        const doctors = await doctorService.getAllDoctors();
        res.json({ success: true, data: doctors });
    } catch (error) {
        next(error);
    }
};

// UPDATE
exports.updateDoctor = async (req, res, next) => {
    try {
        const doctor = await doctorService.updateDoctor(req.params.id, req.body);
        res.json({ success: true, data: doctor });
    } catch (error) {
        next(error);
    }
};

// DELETE
exports.deleteDoctor = async (req, res, next) => {
    try {
        await doctorService.deleteDoctor(req.params.id);
        res.json({ success: true, message: "Doctor deleted" });
    } catch (error) {
        next(error);
    }
};

// FIND AVAILABLE
exports.findAvailable = async (req, res, next) => {
    try {
        const { specialization } = req.query;
        const doctors = await doctorService.findAvailableDoctors(specialization);
        res.json({ success: true, data: doctors });
    } catch (error) {
        next(error);
    }
};
