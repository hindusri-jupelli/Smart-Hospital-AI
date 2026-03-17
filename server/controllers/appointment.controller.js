const appointmentService = require("../services/appointment.service");

exports.createAppointment = async (req, res, next) => {
  try {
    // backend expects field "doctor", but some clients may send "doctorId"
    const body = { ...req.body };
    if (body.doctorId && !body.doctor) {
      body.doctor = body.doctorId;
      delete body.doctorId;
    }

    const appointment = await appointmentService.createAppointment({
      ...body,
      patient: req.user.id  
    });

    res.status(201).json({
      success: true,
      data: appointment
    });

  } catch (error) {
    next(error);
  }
};


exports.getAppointments = async (req, res, next) => {
    try {
        const appointments = await appointmentService.getAppointments();

        res.json({
            success: true,
            data: appointments
        });
    } catch (error) {
        next(error);
    }
};


exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const appointments =
      await appointmentService.getDoctorAppointments(req.params.id);

    res.json({
      success: true,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

exports.getPatientAppointments = async (req, res, next) => {
  try {
    const appointments =
      await appointmentService.getPatientAppointments(req.params.id);

    res.json({
      success: true,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};


exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: "doctorId and date are required"
      });
    }

    const slots =
      await appointmentService.getAvailableSlots(
        doctorId,
        date
      );

    res.status(200).json({
      success: true,
      count: slots.length,
      data: slots
    });
  } catch (error) {
    next(error);
  }
};


exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required"
      });
    }

    const appointment =
      await appointmentService.getAppointmentById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    // If patient → allow only their own appointment and only cancelling
    if (req.user.role === "patient") {
      if (appointment.patient.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You can modify only your own appointment"
        });
      }
      if (status !== "cancelled") {
        return res.status(403).json({
          success: false,
          message: "Patients may only cancel appointments"
        });
      }
    }

    // If doctor → ensure it's their appointment and only accept/reject or cancel
    if (req.user.role === "doctor") {
      const Doctor = require('../models/Doctor');
      const mongoose = require('mongoose');
      let docRec = null;
      const appointmentDoctor = appointment.doctor.toString();

      // first, if the appointment references a doctor document, load it
      if (mongoose.isValidObjectId(appointmentDoctor)) {
        docRec = await Doctor.findById(appointmentDoctor);
      }

      // if the appointment used the user id by mistake, repair it
      if (!docRec && appointmentDoctor === req.user.id) {
        console.debug('appointment stored user id; attempting repair');
        docRec = await Doctor.findOne({ user: req.user.id });
        if (docRec) {
          appointment.doctor = docRec._id;
          await appointment.save();
        }
      }

      // if still no record, try to find one matching the current user
      if (!docRec) {
        docRec = await Doctor.findOne({ user: req.user.id });
      }
      if (!docRec) {
        // fallback to name match (strip Dr. prefix)
        const bare = req.user.name.replace(/^Dr\.?\s*/i, '');
        docRec = await Doctor.findOne({
          name: { $regex: `^${bare}$`, $options: 'i' }
        });
      }

      if (!docRec) {
        console.debug('doctor auth failure: no matching doctor record', req.user, { appointmentDoctor });
        return res.status(403).json({
          success: false,
          message: 'Doctor profile not found for current user'
        });
      }

      const doctorIdStr = docRec._id.toString();
      console.debug('doctor auth validated', { userId: req.user.id, doctorIdStr, appointmentDoctor });

      if (appointmentDoctor !== doctorIdStr && appointmentDoctor !== req.user.id) {
        console.debug('doctor auth mismatch', { doctorIdStr, appointmentDoctor });
        return res.status(403).json({
          success: false,
          message: `You can modify only your own appointments (doctorId=${doctorIdStr}, appointmentDoctor=${appointmentDoctor})`
        });
      }

      const allowed = ["scheduled", "rejected", "cancelled"];
      if (!allowed.includes(status)) {
        return res.status(403).json({
          success: false,
          message: "Doctors may only accept, reject or cancel"
        });
      }
    }

    const updated =
      await appointmentService.updateAppointmentStatus(
        req.params.id,
        status
      );

    res.status(200).json({
      success: true,
      data: updated
    });

  } catch (error) {
    next(error);
  }
};


