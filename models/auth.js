import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
    },
    name: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
      lowercase: true,
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    password: {
      type: String,
      required: true,
      min: 6,
      max: 64,
    },
    role: {
      type: [String],
      enum: ["Buyer", "Seller", "Admin", "Author"],
      default: ["Buyer"],
    },
    photo: {},
    logo: {},
    company: { type: String, default: "" },
    enquiredProperties: [{ type: mongoose.Schema.Types.ObjectId, ref: "Ad" }],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Ad" }],
    about: { type: String, default: "" },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
