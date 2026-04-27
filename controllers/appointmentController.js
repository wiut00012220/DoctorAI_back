const Appointment = require("../models/appointmentModel");
const User = require("../models/userModel");
const catchAsync = require("../utility/catchAsync");
const AppError = require("../utility/AppError");

exports.createAppointment = catchAsync(async (req, res, next) => {
  const {
    doctor,
    appointmentDate,
    appointmentTime,
    reason,
    consultationType,
    patientNote,
  } = req.body;

  const selectedDoctor = await User.findOne({
    _id: doctor,
    role: "doctor",
    approvalStatus: "approved",
  });

  if (!selectedDoctor) {
    return next(new AppError("No approved doctor found with that ID", 404));
  }

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor,
    appointmentDate,
    appointmentTime,
    reason,
    consultationType,
    patientNote,
  });

  res.status(201).json({
    status: "success",
    message: "Appointment created successfully",
    data: {
      appointment,
    },
  });
});

exports.getMyAppointments = catchAsync(async (req, res, next) => {
  const appointments = await Appointment.find({
    patient: req.user._id,
  }).sort("-createdAt");

  res.status(200).json({
    status: "success",
    results: appointments.length,
    data: {
      appointments,
    },
  });
});

exports.getDoctorAppointments = catchAsync(async (req, res, next) => {
  const appointments = await Appointment.find({
    doctor: req.user._id,
  }).sort("-createdAt");

  res.status(200).json({
    status: "success",
    results: appointments.length,
    data: {
      appointments,
    },
  });
});

exports.updateAppointmentStatus = catchAsync(async (req, res, next) => {
  const { status, doctorNote } = req.body;

  const appointment = await Appointment.findOne({
    _id: req.params.id,
    doctor: req.user._id,
  });

  if (!appointment) {
    return next(new AppError("No appointment found with that ID", 404));
  }

  appointment.status = status || appointment.status;
  appointment.doctorNote = doctorNote || appointment.doctorNote;

  await appointment.save();

  res.status(200).json({
    status: "success",
    message: "Appointment status updated successfully",
    data: {
      appointment,
    },
  });
});

exports.cancelMyAppointment = catchAsync(async (req, res, next) => {
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    patient: req.user._id,
  });

  if (!appointment) {
    return next(new AppError("No appointment found with that ID", 404));
  }

  appointment.status = "cancelled";
  await appointment.save();

  res.status(200).json({
    status: "success",
    message: "Appointment cancelled successfully",
    data: {
      appointment,
    },
  });
});
