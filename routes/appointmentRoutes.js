const express = require("express");
const authController = require("../controllers/authController");
const appointmentController = require("../controllers/appointmentController");

const router = express.Router();

router.use(authController.protect);

router.post(
  "/",
  authController.restrictTo("patient"),
  appointmentController.createAppointment,
);

router.get(
  "/my-appointments",
  authController.restrictTo("patient"),
  appointmentController.getMyAppointments,
);

router.patch(
  "/:id/cancel",
  authController.restrictTo("patient"),
  appointmentController.cancelMyAppointment,
);

router.get(
  "/doctor-appointments",
  authController.restrictTo("doctor"),
  appointmentController.getDoctorAppointments,
);

router.patch(
  "/:id/status",
  authController.restrictTo("doctor"),
  appointmentController.updateAppointmentStatus,
);

module.exports = router;
