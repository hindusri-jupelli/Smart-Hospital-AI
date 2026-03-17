const authService = require("../services/auth.service");

exports.register = async (req, res, next) => {
    try {
// normalise role casing and enforce allowlist
        const payload = { ...req.body };
        if (payload.role) {
          payload.role = payload.role.toString().toLowerCase();
        }
        // registration page is public – only patients may register themselves.
        if (payload.role && payload.role !== 'patient') {
            return res.status(403).json({ success: false, message: 'Only patients may self‑register' });
        }
        payload.role = 'patient'; // force patient regardless of input
        
        // we only permit creating a single admin account via the API (token not required)
        // this should never fire from the public register but kept for safety
        if (payload.role === 'admin') {
            const User = require('../models/User');
            const exists = await User.exists({ role: 'admin' });
            if (exists) {
                return res.status(403).json({ success: false, message: 'An admin account already exists' });
            }
        }

        const user = await authService.register(payload);
        // if the new user is a doctor, also create a Doctor document so the
        // frontend can look it up later when filtering appointments
        if (user.role === 'doctor') {
            try {
                const Doctor = require('../models/Doctor');
                // hospital and other fields may be filled later by admin
                await Doctor.create({ name: user.name, specialization: 'General', hospital: null, consultationFee: 0 });
            } catch (err) {
                // non‑fatal, log if something goes wrong
                console.error('failed to create doctor record for user', err);
            }
        }
        // automatically sign token so client can be logged in immediately
        const token = require('jsonwebtoken').sign(
            { id: user._id, role: user.role },
            require('../config/env').JWT_SECRET,
            { expiresIn: '1d' }
        );
        res.status(201).json({
            success: true,
            token,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        console.log('login request body', req.body);
        const { email, password, role } = req.body;
        const { token, user } = await authService.login(
            email,
            password
        );

        // if role was specified by client, ensure it matches the stored role
        if (role) {
          const normalized = role.toString().toLowerCase();
          console.log('login role provided', normalized, 'stored', user.role);
          if (user.role !== normalized) {
            // do not reveal db detail, generic message
            return res.status(401).json({
              success: false,
              message: 'Invalid credentials for selected role'
            });
          }
        }

        // if the user is a doctor we attempt to locate the corresponding
        // Doctor document so the frontend can filter appointments by id
        let extra = {}
        if (user.role === 'doctor') {
          const Doctor = require('../models/Doctor')
          // try by linked user first, then fall back to name match
          let doctorDoc = await Doctor.findOne({ user: user._id });
          if (!doctorDoc) {
            doctorDoc = await Doctor.findOne({ name: user.name });
          }
          if (doctorDoc) {
            extra.doctorId = doctorDoc._id.toString()
          }
        }

        res.json({
            success: true,
            token,
            data: { ...user, ...extra }
        });
    } catch (error) {
        next(error);
    }
};
