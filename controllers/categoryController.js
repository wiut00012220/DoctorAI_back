const Category = require("../models/categoryModel");
const catchAsync = require("../utility/catchAsync");
const AppError = require("../utility/appError");

exports.getAllCategories = catchAsync(async (req, res, next) => {
  const categories = await Category.find({ isActive: true }).sort("name");

  res.status(200).json({
    status: "success",
    results: categories.length,
    data: {
      categories,
    },
  });
});

exports.createCategory = catchAsync(async (req, res, next) => {
  const { name, description, icon } = req.body;

  if (!name) {
    return next(new AppError("Please provide category name", 400));
  }

  const existingCategory = await Category.findOne({ name: name.trim() });

  if (existingCategory) {
    return next(new AppError("This category already exists", 400));
  }

  const category = await Category.create({
    name: name.trim(),
    description,
    icon,
  });

  res.status(201).json({
    status: "success",
    data: {
      category,
    },
  });
});
