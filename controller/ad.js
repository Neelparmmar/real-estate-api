import { nanoid } from "nanoid";
import { uploadImageToS3, deleteFromS3 } from "../helper/upload.js";
import { Ad } from "../models/ad.js";
import { User } from "../models/auth.js";
import { sendContactEmailToAgent } from "../helper/email.js";
import { incrementAdView } from "../helper/incrementAdView.js";
import slugify from "slugify";
export const uploadImage = (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }
    const files = Array.isArray(req.files) ? req.files : [req.files];
    uploadImageToS3(files, req.user._id)
      .then((data) => {
        res.json(data);
      })
      .catch((err) => {
        console.log(err);
        res
          .status(500)
          .json({ error: "Image upload failed. Please try again." });
      });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Image upload failed. Please try again." });
  }
};
export const removeImage = async (req, res) => {
  const { uploadedBy, key } = req.body;
  if (req.user._id != uploadedBy) {
    return res.status(403).json({ error: "Unauthorized action" });
  }
  try {
    await deleteFromS3(key);
    res.json({ success: true });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Image removal failed. Please try again." });
  }
};
export const createdAd = async (req, res) => {
  const {
    photos,
    description,
    address,
    propertyType,
    price,
    landSize,
    landSizeType,
    action,
  } = req.body;
  const isRequired = (v) => {
    return res.json({ error: `${v} is required` });
  };

  if (!address) return isRequired("Address");
  if (!price) return isRequired("Price");
  if (!action) return isRequired("Action");
  if (!photos || photos.length === 0) return isRequired("Photos");
  if (!description) return isRequired("Description");
  if (propertyType === "Land") {
    if (!landSize) return isRequired("Land Size");
    if (!landSizeType) return isRequired("Land Size Type");
  }

  try {
    const ad = new Ad({
      ...req.body,
      slug: slugify(
        `${propertyType}-for-${action}-address-${address}-price-${price}-${nanoid(
          6
        )}`
      ),
      postedBy: req.user._id,
    });
    await ad.save();

    const user = await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { role: "Seller" },
    });
    user.password = undefined;
    res.json({ ok: true, ad, user });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ error: "Ad creation failed. Try again." });
  }
};
export const readAd = async (req, res) => {
  const { slug } = req.params;
  try {
    const ad = await Ad.findOne({ slug })
      .select("-googleMap")
      .populate("postedBy", "username name email phone company");
    if (!ad) {
      return res.status(404).json({ error: "Ad not found" });
    }
    incrementAdView(ad);
    res.json(ad);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Could not fetch ad. Try again." });
  }
};
export const adsForSell = async (req, res) => {
  try {
    const Page = req.params.page || 1;
    const pageSize = 2;
    const skip = (Page - 1) * pageSize;
    const totalAds = await Ad.countDocuments({ actions: "Sell" });
    const ads = await Ad.find({ actions: "Sell" })
      .populate("postedBy", "username name email phone company")
      .skip(skip)
      .limit(pageSize);
    res.json({ ads, Page, totalPages: Math.ceil(totalAds / pageSize) });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Could not fetch ads. Try again." });
  }
};
export const adsForRent = async (req, res) => {
  try {
    const ads = await Ad.find({ actions: "Rent" });
    res.json(ads);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Could not fetch ads. Try again." });
  }
};
export const updateAd = async (req, res) => {
  const { slug } = req.params;
  const {
    photos,
    description,
    address,
    propertyType,
    price,
    landSize,
    landSizeType,
    action,
  } = req.body;
  const isRequired = (v) => {
    return res.json({ error: `${v} is required` });
  };

  if (!address) return isRequired("Address");
  if (!price) return isRequired("Price");
  if (!action) return isRequired("Action");
  if (!photos || photos.length === 0) return isRequired("Photos");
  if (!description) return isRequired("Description");
  if (propertyType === "Land") {
    if (!landSize) return isRequired("Land Size");
    if (!landSizeType) return isRequired("Land Size Type");
  }

  const ad = await Ad.findOne({ slug });
  if (!ad) {
    return res.status(404).json({ error: "Ad not found" });
  }

  if (ad.postedBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: "Unauthorized action" });
  }

  try {
    const updatedAd = await Ad.findOneAndUpdate(
      { slug },
      {
        ...req.body,
        slug: slugify(
          `${propertyType}-for-${action}-address-${address}-price-${price}-${nanoid(
            6
          )}`
        ),
      },
      { new: true }
    );

    res.json({ ok: true, ad: updatedAd });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ error: "Ad update failed. Try again." });
  }
};

export const deleteAd = async (req, res) => {
  try {
    const { slug } = req.params;

    const ad = await Ad.findOne({ slug }).populate("postedBy", "_id");
    if (!ad) {
      return res.status(404).json({ error: "Ad not found" });
    }

    if (ad.postedBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Unauthorized action" });
    }

    await Ad.deleteOne({ slug });

    return res.json({ message: "Ad deleted successfully" });
  } catch (error) {
    console.error("Delete Ad Error:", error);
    return res.status(500).json({ error: "Ad deletion failed. Try again." });
  }
};
export const readUserCreatedAds = async (req, res) => {
  const page = req.params.page || 1;
  const pageSize = 3;
  const skip = (page - 1) * pageSize;
  const totalAds = await Ad.countDocuments({ postedBy: req.user._id });
  try {
    const ads = await Ad.find({ postedBy: req.user._id })
      .select("-googleMap")
      .populate("postedBy", "username name email phone company")
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });
    res.json({ ads, page, totalPages: Math.ceil(totalAds / pageSize) });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Could not fetch user ads. Try again." });
  }
};
export const updateAdStatus = async (req, res) => {
  const { slug } = req.params;
  const { status } = req.body;
  try {
    const ad = await Ad.findOne({ slug });
    if (!ad) {
      return res.status(404).json({ error: "Ad not found" });
    }

    if (ad.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Unauthorized action" });
    }

    ad.status = status;
    await ad.save();

    res.json({ ok: true, ad });
  } catch (error) {
    console.log(error);
    return res
      .status(400)
      .json({ error: "Ad status update failed. Try again." });
  }
};
export const contactAgent = async (req, res) => {
  const { adId, message } = req.body;

  if (!adId) {
    return res.status(400).json({ error: "Ad ID is required" });
  }
  const ad = await Ad.findById(adId).populate("postedBy");
  if (!ad) {
    return res.status(404).json({ error: "Ad not found" });
  }

  const user = await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { enquiredProperties: adId },
  });

  await sendContactEmailToAgent(ad, user, message);
  res.json({ ok: true });
};
export const updateUser = async (req, res) => {
  try {
    const { name, phone, company, address, about, photo, logo } = req.body;

    const updatedFields = {};

    if (name) updatedFields.name = name;
    if (phone) updatedFields.phone = phone;
    if (company) updatedFields.company = company;
    if (address) updatedFields.address = address;
    if (about) updatedFields.about = about;
    if (photo) updatedFields.photo = photo;
    if (logo) updatedFields.logo = logo;

    const user = await User.findByIdAndUpdate(req.user._id, updatedFields, {
      new: true,
    });
    user.password = undefined;
    res.json(user);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "User update failed. Try again." });
  }
};
export const enquiredAds = async (req, res) => {
  try {
    const page = req.params.page || 1;
    const pageSize = 2;
    const skip = (page - 1) * pageSize;

    const user = await User.findById(req.user._id);
    const totalEnquiredAds = Ad.countDocuments({
      _id: { $in: user.enquiredProperties },
    });

    const ads = await Ad.find({ _id: { $in: user.enquiredProperties } })
      .select("-googleMap")
      .populate("postedBy", "username name email phone company")
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    res.json({ ads, page, totalPages: Math.ceil(totalEnquiredAds / pageSize) });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Could not fetch enquired ads. Try again." });
  }
};
export const toggleWishlist = async (req, res) => {
  try {
    const { adId } = req.params;
    const user = await User.findById(req.user._id);
    // if (user.wishlist.includes(adId)) {
    //   user.wishlist.pull(adId);
    // } else {
    //   user.wishlist.push(adId);
    // }
    // await user.save();
    const isWishlist = user.wishlist.includes(adId);

    const update = isWishlist
      ? { $pull: { wishlist: adId } }
      : { $addToSet: { wishlist: adId } };
    const updatedUser = await User.findByIdAndUpdate(req.user._id, update, {
      new: true,
    });

    res.json({
      ok: true,
      message: isWishlist ? "Removed from wishlist" : "Added to wishlist",
      updatedUser,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Could not update wishlist. Try again." });
  }
};
export const wishList = async (req, res) => {
  try {
    const page = req.params.page || 1;
    const pageSize = 2;
    const skip = (page - 1) * pageSize;
    const user = await User.findById(req.user._id);
    const totalWishlistAds = user.wishlist.length;

    const ads = await Ad.find({ _id: { $in: user.wishlist } })
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });
    res.json({ ads, page, totalPages: Math.ceil(totalWishlistAds / pageSize) });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Could not fetch wishlist. Try again." });
  }
};
export const searchAds = async (req, res) => {
  try {
    const {
      address,
      price,
      page = 1,
      actions,
      protoTypes,
      bedrooms,
      bathrooms,
    } = req.body;

    const isNumeric = (value) => !isNaN(parseFloat(value)) && isFinite(value);

    const pageSize = 2;
    const pageNumber = parseInt(page, 10) || 1;
    const skip = (pageNumber - 1) * pageSize;

    const query = {};

    // Optional: filter by address (case-insensitive)
    if (address) {
      query.address = new RegExp(address, "i");
    }

    if (actions) {
      query.actions = actions;
    }

    if (protoTypes && protoTypes !== "All") {
      query.propertyType = protoTypes;
    }

    if (bedrooms && bedrooms !== "All") {
      query.bedrooms = bedrooms;
    }

    if (bathrooms && bathrooms !== "All") {
      query.bathrooms = bathrooms;
    }

    if (isNumeric(price)) {
      const numericPrice = parseFloat(price);
      const minPrice = numericPrice * 0.8;
      const maxPrice = numericPrice * 1.2;
      query.price = { $gte: minPrice, $lte: maxPrice };
    }

    const ads = await Ad.find(query)
      .select("-googleMap")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean();

    const totalAds = await Ad.countDocuments(query);

    res.json({
      ads,
      page: pageNumber,
      totalPages: Math.ceil(totalAds / pageSize),
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Search failed. Try again." });
  }
};
export const togglePublishAd = async (req, res) => {
  try {
    const { adId } = req.params;
    const ad = await Ad.findById(adId);
    if (!ad) {
      return res.status(404).json({ error: "Ad not found" });
    }
    const updatedAd = await Ad.findByIdAndUpdate(
      adId,
      { published: !ad.published },
      { new: true }
    );
    res.json({ ok: true, ad: updatedAd });
  } catch (error) {
    console.log(error);
    res
      .status(400)
      .json({ error: "Could not toggle publish status. Try again." });
  }
};
