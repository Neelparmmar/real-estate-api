import express from "express";
import multer from "multer";
import {
  removeImage,
  uploadImage,
  createdAd,
  updateAd,
  readAd,
  deleteAd,
  adsForSell,
  adsForRent,
  readUserCreatedAds,
  updateAdStatus,
  contactAgent,
  updateUser,
  enquiredAds,
  toggleWishlist,
  wishList,
  searchAds,
  togglePublishAd,
} from "../controller/ad.js";
import { isAdmin, requireSignIn } from "../middleware/auth.js";
const router = express.Router();
const storage = multer({ storage: multer.memoryStorage() });

router.post("/createad", requireSignIn, createdAd);
router.put("/update-ad/:slug", requireSignIn, updateAd);
router.delete("/remove-ad/:slug", requireSignIn, deleteAd);

router.post("/upload-image", requireSignIn, storage.any(), uploadImage);
router.delete("/remove-image", requireSignIn, removeImage);
router.get("/ads-for-sell/:page", requireSignIn, adsForSell);
router.get("/ads-for-rent/:page", requireSignIn, adsForRent);
router.get("/user-ads/:page", requireSignIn, readUserCreatedAds);
router.post("/user-ad-status/:slug", requireSignIn, updateAdStatus);
router.post("/contact-agent", requireSignIn, contactAgent);
router.get("/:slug", requireSignIn, readAd);
router.put("/update-user", requireSignIn, updateUser);
router.get("/enquired-ads/:page", requireSignIn, enquiredAds);
router.put("/toggle-wishlist/:adId", requireSignIn, toggleWishlist);
router.get("/wishlist/:page", requireSignIn, wishList);
router.post("/search-ad", requireSignIn, searchAds);

//admin function
router.put("/toggle-publish/:adId", requireSignIn, isAdmin, togglePublishAd);
export default router;
