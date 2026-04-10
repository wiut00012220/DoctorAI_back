const User = require("../models/userModel");
const catchAsync = require("../utility/catchAsync");
const AppError = require("../utility/appError");

exports.getPendingDoctors = catchAsync(async (req, res, next) => {
  const pendingDoctors = await User.find({
    role: "doctor",
    approvalStatus: "pending",
  });

  res.status(200).json({
    status: "success",
    results: pendingDoctors.length,
    data: {
      doctors: pendingDoctors,
    },
  });
});

exports.getAllDoctors = catchAsync(async (req, res, next) => {
  const doctors = await User.find({ role: "doctor" });

  res.status(200).json({
    status: "success",
    results: doctors.length,
    data: {
      doctors,
    },
  });
});

exports.getAllPatients = catchAsync(async (req, res, next) => {
  const patients = await User.find({ role: "patient" });

  res.status(200).json({
    status: "success",
    results: patients.length,
    data: {
      patients,
    },
  });
});

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find();

  res.status(200).json({
    status: "success",
    results: users.length,
    data: {
      users,
    },
  });
});

exports.approveDoctor = catchAsync(async (req, res, next) => {
  const doctor = await User.findOne({
    _id: req.params.id,
    role: "doctor",
  });

  if (!doctor) {
    return next(new AppError("No doctor found with that ID", 404));
  }

  doctor.approvalStatus = "approved";
  doctor.approvedAt = Date.now();
  doctor.rejectedAt = undefined;

  await doctor.save({ validateBeforeSave: false });

  res.status(200).json({
    status: "success",
    message: "Doctor approved successfully",
    data: {
      doctor,
    },
  });
});

exports.rejectDoctor = catchAsync(async (req, res, next) => {
  const doctor = await User.findOne({
    _id: req.params.id,
    role: "doctor",
  });

  if (!doctor) {
    return next(new AppError("No doctor found with that ID", 404));
  }

  doctor.approvalStatus = "rejected";
  doctor.rejectedAt = Date.now();
  doctor.approvedAt = undefined;

  await doctor.save({ validateBeforeSave: false });

  res.status(200).json({
    status: "success",
    message: "Doctor rejected successfully",
    data: {
      doctor,
    },
  });
});
