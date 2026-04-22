const catchAsync = require("../utility/catchAsync");
const AppError = require("../utility/appError");
const { analyzeSymptomsWithGemini } = require("../services/geminiService");
const {
  getRecommendedDoctors,
} = require("../services/doctorRecommendationService");

exports.analyzeSymptoms = catchAsync(async (req, res, next) => {
  const { symptoms, location } = req.body;

  if (!symptoms || symptoms.trim().length < 10) {
    return next(
      new AppError("Please provide a more detailed symptom description.", 400),
    );
  }

  const analysis = await analyzeSymptomsWithGemini(symptoms);

  const doctors = await getRecommendedDoctors({
    specialization: analysis.recommendedSpecialization,
    location,
    limit: 5,
  });

  res.status(200).json({
    status: "success",
    data: {
      analysis,
      recommendedDoctors: doctors,
    },
  });
});
