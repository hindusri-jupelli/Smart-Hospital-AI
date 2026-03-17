const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const AppError = require("../utils/AppError");

/* ======================================================
   CREATE APPOINTMENT
====================================================== */

exports.createAppointment = async (data) => {
  const { doctor, patient, date } = data;

  const doctorExists = await Doctor.findById(doctor);
  if (!doctorExists) {
    throw new AppError("Doctor not found", 404);
  }

  if (!doctorExists.available) {
    throw new AppError("Doctor is currently unavailable", 400);
  }

  const SLOT_DURATION = doctorExists.slotDuration || 30;

  const newStart = new Date(date);
  const newEnd = new Date(
    newStart.getTime() + SLOT_DURATION * 60000
  );

  /* Working Hours Validation */

  const [startHour, startMinute] =
    doctorExists.workingHours.start.split(":");
  const [endHour, endMinute] =
    doctorExists.workingHours.end.split(":");

  const appointmentMinutes =
    newStart.getHours() * 60 + newStart.getMinutes();

  const workingStartMinutes =
    parseInt(startHour) * 60 + parseInt(startMinute);

  const workingEndMinutes =
    parseInt(endHour) * 60 + parseInt(endMinute);

  if (
    appointmentMinutes < workingStartMinutes ||
    appointmentMinutes >= workingEndMinutes
  ) {
    throw new AppError(
      "Appointment outside doctor's working hours",
      400
    );
  }

  /* Overlap Check */

  const existingAppointments = await Appointment.find({
    doctor,
    status: "scheduled"
  });

  for (let existing of existingAppointments) {
    const existingStart = new Date(existing.date);
    const existingEnd = new Date(
      existingStart.getTime() + SLOT_DURATION * 60000
    );

    const isOverlapping =
      existingStart < newEnd &&
      existingEnd > newStart;

    if (isOverlapping) {
      throw new AppError(
        "Doctor already booked in this time range",
        400
      );
    }
  }

  // create with pending status; actual scheduling happens when doctor accepts
  const appointment = await Appointment.create({
    doctor,
    patient,
    date: newStart,
    status: "pending"
  });

  // do not alter doctor's availability yet, wait until status is changed to "scheduled"
  return appointment;
};

/* ======================================================
   UPDATE DOCTOR AVAILABILITY
====================================================== */

const updateDoctorAvailability = async (
  doctorId,
  date
) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) return;

  const SLOT_DURATION = doctor.slotDuration || 30;

  const [startHour, startMinute] =
    doctor.workingHours.start.split(":");
  const [endHour, endMinute] =
    doctor.workingHours.end.split(":");

  const workingStart =
    parseInt(startHour) * 60 + parseInt(startMinute);
  const workingEnd =
    parseInt(endHour) * 60 + parseInt(endMinute);

  const totalWorkingMinutes =
    workingEnd - workingStart;

  const maxSlots = Math.floor(
    totalWorkingMinutes / SLOT_DURATION
  );

  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);

  const dayEnd = new Date(dayStart);
  dayEnd.setHours(23, 59, 59, 999);

  const bookedCount =
    await Appointment.countDocuments({
      doctor: doctorId,
      status: "scheduled",
      date: { $gte: dayStart, $lte: dayEnd }
    });

  if (bookedCount >= maxSlots) {
    doctor.available = false;
    await doctor.save();
  }
};

/* ======================================================
   GET AVAILABLE SLOTS
====================================================== */

exports.getAvailableSlots = async (
  doctorId,
  date
) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw new AppError("Doctor not found", 404);
  }

  if (!doctor.available) {
    return [];
  }

  const SLOT_DURATION = doctor.slotDuration || 30;

  const [startHour, startMinute] =
    doctor.workingHours.start.split(":");
  const [endHour, endMinute] =
    doctor.workingHours.end.split(":");

  const dayStart = new Date(date);
  dayStart.setHours(
    parseInt(startHour),
    parseInt(startMinute),
    0,
    0
  );

  const dayEnd = new Date(date);
  dayEnd.setHours(
    parseInt(endHour),
    parseInt(endMinute),
    0,
    0
  );

  const calendarStart = new Date(date);
  calendarStart.setHours(0, 0, 0, 0);

  const calendarEnd = new Date(date);
  calendarEnd.setHours(23, 59, 59, 999);

  const bookedAppointments =
    await Appointment.find({
      doctor: doctorId,
      status: "scheduled",
      date: {
        $gte: calendarStart,
        $lte: calendarEnd
      }
    });

  const bookedTimes =
    bookedAppointments.map(app =>
      new Date(app.date).getTime()
    );

  const availableSlots = [];
  let current = new Date(dayStart);

  while (current < dayEnd) {
    if (!bookedTimes.includes(current.getTime())) {
      availableSlots.push(new Date(current));
    }

    current = new Date(
      current.getTime() +
      SLOT_DURATION * 60000
    );
  }

  return availableSlots;
};

/* ======================================================
   UPDATE APPOINTMENT STATUS
====================================================== */

exports.updateAppointmentStatus = async (id, status) => {
  const appointment = await Appointment.findById(id);

  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  if (appointment.status === "cancelled") {
    throw new AppError(
      "Cancelled appointment cannot be modified",
      400
    );
  }

  if (appointment.status === "completed") {
    throw new AppError(
      "Completed appointment cannot be modified",
      400
    );
  }

  if (
    status === "cancelled" &&
    new Date(appointment.date) < new Date()
  ) {
    throw new AppError(
      "Cannot cancel past appointment",
      400
    );
  }

  // when moving from pending -> scheduled we must re‑run the slot/availability checks
  if (status === "scheduled") {
    const doctorExists = await Doctor.findById(appointment.doctor);
    if (!doctorExists) {
      throw new AppError("Doctor not found", 404);
    }
    if (!doctorExists.available) {
      throw new AppError("Doctor is currently unavailable", 400);
    }

    const SLOT_DURATION = doctorExists.slotDuration || 30;
    const newStart = new Date(appointment.date);
    const newEnd = new Date(
      newStart.getTime() + SLOT_DURATION * 60000
    );

    /* Working Hours Validation */
    const [startHour, startMinute] =
      doctorExists.workingHours.start.split(":");
    const [endHour, endMinute] =
      doctorExists.workingHours.end.split(":");

    const appointmentMinutes =
      newStart.getHours() * 60 + newStart.getMinutes();

    const workingStartMinutes =
      parseInt(startHour) * 60 + parseInt(startMinute);

    const workingEndMinutes =
      parseInt(endHour) * 60 + parseInt(endMinute);

    if (
      appointmentMinutes < workingStartMinutes ||
      appointmentMinutes >= workingEndMinutes
    ) {
      throw new AppError(
        "Appointment outside doctor's working hours",
        400
      );
    }

    /* Overlap Check */
    const existingAppointments = await Appointment.find({
      doctor: appointment.doctor,
      status: "scheduled",
      _id: { $ne: appointment._id }
    });

    for (let existing of existingAppointments) {
      const existingStart = new Date(existing.date);
      const existingEnd = new Date(
        existingStart.getTime() + SLOT_DURATION * 60000
      );

      const isOverlapping =
        existingStart < newEnd &&
        existingEnd > newStart;

      if (isOverlapping) {
        throw new AppError(
          "Doctor already booked in this time range",
          400
        );
      }
    }

    // finally update availability because we just scheduled an appointment
    await updateDoctorAvailability(
      doctorExists._id,
      newStart
    );
  }

  appointment.status = status;
  await appointment.save();

  if (status === "cancelled") {
    const doctor = await Doctor.findById(
      appointment.doctor
    );
    if (doctor) {
      doctor.available = true;
      await doctor.save();
    }
  }

  return appointment;
};

/* ======================================================
   GET APPOINTMENTS
====================================================== */

exports.getDoctorAppointments = async (doctorId) => {
  return await Appointment.find({ doctor: doctorId })
    .populate("patient", "name email");
};

exports.getPatientAppointments = async (patientId) => {
  return await Appointment.find({ patient: patientId })
    .populate("doctor", "name specialization");
};

exports.getAppointmentById = async (id) => {
  return await Appointment.findById(id);
};

/* ======================================================
   GET ALL APPOINTMENTS (ADMIN)
====================================================== */

exports.getAppointments = async () => {
  return await Appointment.find()
    .populate("doctor", "name specialization")
    .populate("patient", "name email");
};
