const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    specialization: {
        type: String,
        required: true
    },
    hospital: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hospital",
        required: true
    },
    // optional URL for the doctor's profile picture
    image: {
        type: String,
        required: false
    },
    // link to auth user when one exists (admin‑created or via registration)
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false
    },
    available: {
        type: Boolean,
        default: true
    },
    consultationFee: {
        type: Number,
        required: true
    }
    ,
    slotDuration: {
        type: Number,
        default: 30
    },
    workingHours: {
        start: { type: String, default: "09:00" },
        end: { type: String, default: "17:00" }
    }
}, { timestamps: true });

module.exports = mongoose.model("Doctor", doctorSchema);
