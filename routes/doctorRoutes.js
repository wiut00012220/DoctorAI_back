const express = require("express");
const doctorController = require("../controllers/doctorController");

const router = express.Router();

router.get("/category/:categoryName", doctorController.getDoctorsByCategory);
router.get("/", doctorController.getAllDoctors);
router.get("/:id", doctorController.getDoctor);

module.exports = router;
