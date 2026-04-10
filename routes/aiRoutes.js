const express = require("express");
const aiController = require("../controllers/aiController");

const router = express.Router();

router.post("/analyze-symptoms", aiController.analyzeSymptoms);

module.exports = router;
