const jwt = require("jsonwebtoken");
const { promisify } = require("util");
const User = require("../models/userModel");
const Category = require("../models/categoryModel");
const catchAsync = require("../utility/catchAsync");
const AppError = require("../utility/appError");

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);

  user.password = undefined;

  res.status(statusCode).json({
    status: "success",
    token,
    data: {
      user,
    },
  });
};

exports.signupPatient = catchAsync(async (req, res, next) => {
  const newPatient = await User.create({
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    phone: req.body.phone,
    gender: req.body.gender,
    age: req.body.age,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
    role: "patient",
    photo: req.body.photo,
  });

  createSendToken(newPatient, 201, res);
});

exports.signupDoctor = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({
    name: req.body.specialization,
    isActive: true,
  });

  if (!category) {
    return next(new AppError("Selected doctor category does not exist", 400));
  }

  const newDoctor = await User.create({
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    phone: req.body.phone,
    gender: req.body.gender,
    age: req.body.age,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
    role: "doctor",
    photo: req.body.photo,

    specialization: category.name,
    certificateNumber: req.body.certificateNumber,
    certificateImage: req.body.certificateImage,
    experience: req.body.experience,
    clinicName: req.body.clinicName,
    location: req.body.location,
    consultationFee: req.body.consultationFee,
    bio: req.body.bio,
    languages: req.body.languages,
    consultationType: req.body.consultationType,
    availableDays: req.body.availableDays,
    availableTime: req.body.availableTime,
  });

  createSendToken(newDoctor, 201, res);
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError("Please provide email and password", 400));
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Incorrect email or password", 401));
  }

  if (user.role === "doctor" && user.approvalStatus !== "approved") {
    return next(
      new AppError("Your doctor account is waiting for admin approval", 403),
    );
  }

  createSendToken(user, 200, res);
});

exports.protect = catchAsync(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(
      new AppError("You are not logged in. Please log in to get access.", 401),
    );
  }

  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

  const currentUser = await User.findById(decoded.id).select(
    "+passwordChangedAt",
  );

  if (!currentUser) {
    return next(
      new AppError("The user belonging to this token no longer exists.", 401),
    );
  }

  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError("User recently changed password. Please log in again.", 401),
    );
  }

  if (
    currentUser.role === "doctor" &&
    currentUser.approvalStatus !== "approved"
  ) {
    return next(
      new AppError("Your doctor account is not approved by admin yet.", 403),
    );
  }

  req.user = currentUser;
  next();
});

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403),
      );
    }

    next();
  };
};
