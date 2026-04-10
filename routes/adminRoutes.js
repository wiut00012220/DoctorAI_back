const express = require("express");
const authController = require("../controllers/authController");
const adminController = require("../controllers/adminController");

const router = express.Router();

router.use(authController.protect);
router.use(authController.restrictTo("admin"));

router.get("/doctors/pending", adminController.getPendingDoctors);
router.get("/doctors", adminController.getAllDoctors);
router.get("/patients", adminController.getAllPatients);
router.get("/users", adminController.getAllUsers);

router.patch("/doctors/:id/approve", adminController.approveDoctor);
router.patch("/doctors/:id/reject", adminController.rejectDoctor);

module.exports = router;
