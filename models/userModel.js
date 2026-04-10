const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "Please tell us your first name"],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, "Please tell us your last name"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Please provide your phone number"],
      trim: true,
    },
    gender: {
      type: String,
      enum: ["male", "female"],
      required: [true, "Please specify your gender"],
    },
    age: {
      type: Number,
      required: [true, "Please provide your age"],
      min: [0, "Age cannot be negative"],
      max: [120, "Age cannot be more than 120"],
    },
    email: {
      type: String,
      required: [true, "Please provide your email"],
      unique: true,
      lowercase: true,
      validate: [validator.isEmail, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: 8,
      select: false,
    },
    passwordConfirm: {
      type: String,
      required: [true, "Please confirm your password"],
      validate: {
        validator: function (el) {
          return el === this.password;
        },
        message: "Passwords are not the same!",
      },
    },
    role: {
      type: String,
      enum: ["admin", "doctor", "patient"],
      default: "patient",
    },
    photo: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
      select: false,
    },

    specialization: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "doctor";
      },
    },
    certificateNumber: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "doctor";
      },
    },
    certificateImage: {
      type: String,
      required: function () {
        return this.role === "doctor";
      },
    },
    experience: {
      type: Number,
      min: [0, "Experience cannot be negative"],
      required: function () {
        return this.role === "doctor";
      },
    },
    clinicName: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "doctor";
      },
    },
    location: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "doctor";
      },
    },
    consultationFee: {
      type: Number,
      min: [0, "Consultation fee cannot be negative"],
      required: function () {
        return this.role === "doctor";
      },
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, "Bio cannot be more than 500 characters"],
      required: function () {
        return this.role === "doctor";
      },
    },
    languages: {
      type: [String],
      default: [],
    },
    consultationType: {
      type: String,
      enum: ["online", "offline", "both"],
      required: function () {
        return this.role === "doctor";
      },
    },
    availableDays: {
      type: [String],
      default: [],
    },
    availableTime: {
      type: String,
      trim: true,
    },

    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: function () {
        return this.role === "doctor" ? "pending" : "approved";
      },
    },
    approvedAt: Date,
    rejectedAt: Date,

    ratingsAverage: {
      type: Number,
      default: 4.5,
      min: [1, "Rating must be above 1.0"],
      max: [5, "Rating must be below 5.0"],
      set: (val) => Math.round(val * 10) / 10,
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },

    passwordChangedAt: {
      type: Date,
      select: false,
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
  this.passwordConfirm = undefined;
});

userSchema.pre("save", function () {
  if (!this.isModified("password") || this.isNew) return;

  this.passwordChangedAt = Date.now() - 1000;
});

userSchema.pre(/^find/, function () {
  this.find({ isActive: { $ne: false } });
});

userSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword,
) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10,
    );

    return JWTTimestamp < changedTimestamp;
  }

  return false;
};

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
