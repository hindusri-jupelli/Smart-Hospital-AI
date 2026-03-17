const Doctor = require("../models/Doctor");
const AppError = require("../utils/AppError");

exports.createDoctor = async (data) => {
  return await Doctor.create(data);
};

exports.getAllDoctors = async () => {
  return await Doctor.find().populate("hospital");
};

exports.updateDoctor = async (id, data) => {
  const doctor = await Doctor.findByIdAndUpdate(
    id,
    data,
    { new: true }
  );

  if (!doctor) {
    throw new AppError("Doctor not found", 404);
  }

  return doctor;
};

exports.deleteDoctor = async (id) => {
  const doctor = await Doctor.findByIdAndDelete(id);

  if (!doctor) {
    throw new AppError("Doctor not found", 404);
  }

  return doctor;
};

exports.findAvailableDoctors = async (specialization) => {
  const filter = { available: true };

  if (specialization) {
    filter.specialization = specialization;
  }

  return await Doctor.find(filter).populate("hospital");
};
