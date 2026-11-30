
const mongoose = require("mongoose");

const Purchase = require("../models/Purchase");
const Artwork = require("../models/Artwork");
const User = require("../models/User");

// Subscription purchase limits
const PURCHASE_LIMITS = {
  free: 3,
  pro: 9,
  premium: Infinity,
};

// Reset monthly purchase period
const resetPurchasePeriodIfExpired = async (buyer, session = null) => {
  const now = new Date();

  if (!buyer.purchasePeriodEnd || now >= buyer.purchasePeriodEnd) {
    buyer.purchasesCount = 0;
    buyer.purchasePeriodStart = now;

    const nextPeriod = new Date(now);
    nextPeriod.setMonth(nextPeriod.getMonth() + 1);

    buyer.purchasePeriodEnd = nextPeriod;

    if (session) {
      await buyer.save({ session });
    } else {
      await buyer.save();
    }
  }
};

// CREATE PURCHASE
const createPurchase = async (req, res) => {
  try {
    const { artworkId } = req.body;
    const buyerId = req.user._id;

    if (!mongoose.isValidObjectId(artworkId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artwork ID",
      });
    }

    const buyer = await User.findById(buyerId);

    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await resetPurchasePeriodIfExpired(buyer);

    const currentTier = buyer.subscriptionTier || "free";
    const purchaseLimit = PURCHASE_LIMITS[currentTier];

    if (purchaseLimit === undefined) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan",
      });
    }

    if (buyer.purchasesCount >= purchaseLimit) {
      return res.status(403).json({
        success: false,
        message: "Monthly purchase limit reached. Please upgrade your plan.",
      });
    }

    const artwork = await Artwork.findOne({
      _id: artworkId,
      isPublished: true,
    });

    if (!artwork) {
      return res.status(404).json({
        success: false,
        message: "Artwork not found",
      });
    }

    if (artwork.artist.toString() === buyerId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot purchase your own artwork",
      });
    }

    const existingPurchase = await Purchase.findOne({
      buyer: buyerId,
      artwork: artworkId,
    });

    if (existingPurchase) {
      if (existingPurchase.paymentStatus === "completed") {
        return res.status(409).json({
          success: false,
          message: "You have already purchased this artwork",
        });
      }

      if (existingPurchase.paymentStatus === "pending") {
        return res.status(200).json({
          success: true,
          message: "Existing pending purchase found",
          purchase: existingPurchase,
        });
      }

      return res.status(409).json({
        success: false,
        message: "Previous purchase failed. Please contact support.",
      });
    }

    const purchase = await Purchase.create({
      buyer: buyerId,
      artwork: artwork._id,
      artist: artwork.artist,
      amount: artwork.price,
      paymentStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Purchase initiated successfully",
      purchase,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Purchase record already exists",
      });
    }

    console.error("Create Purchase Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create purchase",
    });
  }
};

// COMPLETE PURCHASE
// Call ONLY from a verified Stripe webhook.
const completePurchase = async (purchaseId, paymentIntentId) => {
  if (!mongoose.isValidObjectId(purchaseId)) {
    throw new Error("Invalid purchase ID");
  }

  if (!paymentIntentId) {
    throw new Error("Payment intent ID is required");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const purchase = await Purchase.findById(purchaseId).session(session);

    if (!purchase) {
      throw new Error("Purchase not found");
    }

    // Idempotency protection
    if (purchase.paymentStatus === "completed") {
      await session.commitTransaction();
      return purchase;
    }

    if (purchase.paymentStatus !== "pending") {
      throw new Error("Purchase is not pending");
    }

    const buyer = await User.findById(purchase.buyer).session(session);

    if (!buyer) {
      throw new Error("Buyer not found");
    }

    await resetPurchasePeriodIfExpired(buyer, session);

    const currentTier = buyer.subscriptionTier || "free";
    const purchaseLimit = PURCHASE_LIMITS[currentTier];

    if (purchaseLimit === undefined) {
      throw new Error("Invalid subscription plan");
    }

    if (buyer.purchasesCount >= purchaseLimit) {
      throw new Error("Monthly purchase limit reached");
    }

    const artwork = await Artwork.findById(purchase.artwork).session(session);

    if (!artwork) {
      throw new Error("Artwork not found");
    }

    if (!artwork.isPublished) {
      throw new Error("Artwork is no longer published");
    }

    purchase.paymentStatus = "completed";
    purchase.paymentIntentId = paymentIntentId;

    await purchase.save({ session });

    buyer.purchasesCount += 1;
    await buyer.save({ session });

    artwork.salesCount += 1;
    await artwork.save({ session });

    await session.commitTransaction();

    return purchase;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

// GET MY PURCHASES
const getMyPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find({
      buyer: req.user._id,
      paymentStatus: "completed",
    })
      .populate("artwork")
      .populate("artist", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: purchases.length,
      purchases,
    });
  } catch (error) {
    console.error("Get My Purchases Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchases",
    });
  }
};

module.exports = {
  createPurchase,
  completePurchase,
  getMyPurchases,
};
