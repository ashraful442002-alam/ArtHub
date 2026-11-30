
const mongoose = require("mongoose");

const purchaseSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    artwork: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Artwork",
      required: true,
    },

    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },

    paymentIntentId: {
      type: String,
      default: null,
    },

    checkoutSessionId: {
  type: String,
  default: null,
},
  },
  { timestamps: true }
);

purchaseSchema.index({ buyer: 1, artwork: 1 }, { unique: true });

const Purchase = mongoose.model("Purchase", purchaseSchema);

module.exports = Purchase;
