const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Appointment must belong to a patient"],
    },
    doctor: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Appointment must belong to a doctor"],
    },
    appointmentDate: {
      type: Date,
      required: [true, "Please provide appointment date"],
    },
    appointmentTime: {
      type: String,
      required: [true, "Please provide appointment time"],
    },
    reason: {
      type: String,
      required: [true, "Please provide appointment reason"],
      trim: true,
    },
    consultationType: {
      type: String,
      enum: ["online", "offline"],
      default: "offline",
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
    patientNote: String,
    doctorNote: String,
  },
  { timestamps: true },
);

appointmentSchema.pre(/^find/, async function () {
  this.populate({
    path: "patient",
    select: "firstName lastName email phone photo",
  }).populate({
    path: "doctor",
    select:
      "firstName lastName email phone photo specialization clinicName location consultationFee",
  });

  return;
});

const Appointment = mongoose.model("Appointment", appointmentSchema);

module.exports = Appointment;
