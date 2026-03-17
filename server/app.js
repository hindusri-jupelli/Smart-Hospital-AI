const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const hospitalRoutes = require("./routes/hospital.routes");
const doctorRoutes = require("./routes/doctor.routes");
const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middleware/error.middleware");
const appointmentRoutes = require("./routes/appointment.routes");
const recommendationRoutes = require("./routes/recommendation.routes");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/hospitals", hospitalRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/recommendations", recommendationRoutes);

/* 404 handler */
app.use((req, res, next) => {
  const AppError = require("./utils/AppError");
  next(new AppError(`Cannot find ${req.originalUrl}`, 404));
});


/* Global Error Handler */
app.use(errorHandler);

module.exports = app;
