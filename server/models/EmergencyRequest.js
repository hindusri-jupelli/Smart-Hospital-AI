const mongoose = require("mongoose");

const emergencySchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  symptoms: {
    type: String,
    required: true
  },

  severity: {
    type: String,
    enum: ["Low", "Medium", "High", "Critical"],
    required: true
  },

  status: {
    type: String,
    enum: ["Pending", "Assigned", "Completed"],
    default: "Pending"
  }

}, { timestamps: true });

module.exports = mongoose.model("EmergencyRequest", emergencySchema);
