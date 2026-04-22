const User = require("../models/userModel");
const catchAsync = require("../utility/catchAsync");
const AppError = require("../utility/appError");
const APIFeatures = require("../utility/apiFeatures");

exports.getAllDoctors = catchAsync(async (req, res, next) => {
  const baseFilter = {
    role: "doctor",
    approvalStatus: "approved",
  };

  const features = new APIFeatures(
    User.find(baseFilter).select(
      "firstName lastName specialization experience ratingsAverage ratingsQuantity photo location consultationFee clinicName",
    ),
    req.query,
  )
    .filter()
    .search()
    .sort()
    .limitFields()
    .paginate();

  const doctors = await features.query;

  res.status(200).json({
    status: "success",
    results: doctors.length,
    data: {
      doctors,
    },
  });
});

exports.getDoctorsByCategory = catchAsync(async (req, res, next) => {
  const { categoryName } = req.params;

  const features = new APIFeatures(
    User.find({
      role: "doctor",
      approvalStatus: "approved",
      specialization: {
        $regex: `^${categoryName.trim()}$`,
        $options: "i",
      },
    }).select(
      "firstName lastName specialization experience ratingsAverage ratingsQuantity photo location consultationFee clinicName",
    ),
    req.query,
  )
    .search()
    .sort()
    .limitFields()
    .paginate();

  const doctors = await features.query;

  if (!doctors.length) {
    return next(
      new AppError("No approved doctors found in this category", 404),
    );
  }

  res.status(200).json({
    status: "success",
    results: doctors.length,
    data: {
      doctors,
    },
  });
});

exports.getDoctor = catchAsync(async (req, res, next) => {
  const doctor = await User.findOne({
    _id: req.params.id,
    role: "doctor",
    approvalStatus: "approved",
  }).select("-__v");

  if (!doctor) {
    return next(new AppError("No approved doctor found with that ID", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      doctor,
    },
  });
});
