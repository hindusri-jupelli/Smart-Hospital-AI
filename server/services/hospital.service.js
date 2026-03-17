const Hospital = require("../models/Hospital");
const AppError = require("../utils/AppError");

exports.createHospital = async (data) => {
  return await Hospital.create(data);
};

exports.getAllHospitals = async () => {
  return await Hospital.find();
};

exports.updateHospital = async (id, data) => {
  const hospital = await Hospital.findByIdAndUpdate(
    id,
    data,
    { new: true }
  );

  if (!hospital) {
    throw new AppError("Hospital not found", 404);
  }

  return hospital;
};

exports.deleteHospital = async (id) => {
  const hospital = await Hospital.findByIdAndDelete(id);

  if (!hospital) {
    throw new AppError("Hospital not found", 404);
  }

  return hospital;
};

exports.findNearbyHospitals = async (lng, lat, distance = 500000) => {
  return await Hospital.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [
            parseFloat(lng),
            parseFloat(lat)
          ]
        },
        distanceField: "distance",
        maxDistance: distance,
        spherical: true
      }
    },
    {
      $sort: { distance: -1 } // 🔥 decreasing order
    }
  ]);
};

exports.getAvailableICU = async () => {
  return await Hospital.find({ icuBeds: { $gt: 0 } });
};

exports.getHospitalById = async (id) => {
  const hospital = await Hospital.findById(id);

  if (!hospital) {
    throw new AppError("Hospital not found", 404);
  }

  return hospital;
};
