import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    googleSubject: { type: String, unique: true, sparse: true },
    googleLastLoginAt: { type: Date },
    suspendedAt: { type: Date, default: null },
    role: {
  type: String,
  enum: ["user", "admin"],
  default: "user",
  required: true,
},
    emailVerifiedAt: {
  type: Date,
  default: null,
},
emailVerificationTokenHash: {
  type: String,
  select: false,
},
emailVerificationExpiresAt: {
  type: Date,
  select: false,
},
passwordResetTokenHash: {
  type: String,
  select: false,
},
passwordResetExpiresAt: {
  type: Date,
  select: false,
},
  },
  {
    timestamps: true,
  }
);

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

sessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

export const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export const Session =
  mongoose.models.Session ||
  mongoose.model("Session", sessionSchema);