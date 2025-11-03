import { Ad } from "../models/ad.js";
export const incrementAdView = async (ad) => {
  await Ad.findByIdAndUpdate(ad._id, { $inc: { views: 1 } }, { new: true });
};
