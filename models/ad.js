import mongoose from "mongoose";

const adShchema = new mongoose.Schema(
  {
    photo: [{}],
    price: {
      type: String,
      index: true,
      maxLength: 255,
    },
    address: {
      type: String,
      index: true,
      maxLength: 255,
    },
    propertyType: {
      type: String,
      default: "House",
      enum: ["House", "Apartment", "TownHouse", "Land"],
    },
    bedRooms: Number,
    bathRooms: Number,
    landSize: Number,
    landSizeType: String,
    carPark: Number,
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [151.2077858, -33.862341],
      },
    },
    googleMap: {},
    title: {
      type: String,
      maxLength: 255,
    },
    slug: {
      type: String,
      unique: true,
      index: true,
      lowercase: true,
    },
    description: {},
    features: {},
    nearBy: {},
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    actions: {
      type: String,
      default: "Sell",
      enum: ["Sell", "Rent"],
    },
    views: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: [
        "In market",
        "Under offer",
        "Deposite taken",
        "Contact agent",
        "Sold",
        "Rented",
      ],
      default: "In market",
    },
    inspectionTimes: String,
    published: Boolean,
  },
  { timestamps: true }
);
adShchema.index({ location: "2dsphere" });
export const Ad = mongoose.model("Ad", adShchema);
