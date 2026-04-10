const User = require("../models/userModel");

exports.getRecommendedDoctors = async ({
  specialization,
  limit = 5,
  location,
}) => {
  const filter = {
    role: "doctor",
    approvalStatus: "approved",
    specialization,
  };

  if (location) {
    filter.location = { $regex: location, $options: "i" };
  }

  const doctors = await User.find(filter)
    .select(
      "firstName lastName specialization experience ratingsAverage ratingsQuantity photo location consultationFee clinicName consultationType",
    )
    .sort("-ratingsAverage -ratingsQuantity -experience")
    .limit(limit);

  return doctors;
};
