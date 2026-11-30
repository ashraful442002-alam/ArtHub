
const mongoose = require("mongoose");

const stripe = require("../config/stripe");
const Artwork = require("../models/Artwork");
const Purchase = require("../models/Purchase");

const {
  completePurchase,
} = require("./purchase.controller");

// CREATE STRIPE CHECKOUT SESSION
const createCheckoutSession = async (req, res) => {
  try {
    const { artworkId } = req.body;
    const buyerId = req.user._id;

    if (!mongoose.isValidObjectId(artworkId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artwork ID",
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

    const purchase = await Purchase.findOne({
      buyer: buyerId,
      artwork: artwork._id,
      paymentStatus: "pending",
    });

    if (!purchase) {
      return res.status(400).json({
        success: false,
        message: "Valid pending purchase not found",
      });
    }

    // Use the saved purchase amount as the payment source.
    const amountInCents = Math.round(
      Number(purchase.amount) * 100
    );

    if (
      !Number.isFinite(amountInCents) ||
      amountInCents < 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid artwork price. Minimum USD payment is $0.50",
      });
    }

    // Reuse an existing open Checkout Session when possible.
    if (purchase.checkoutSessionId) {
      try {
        const existingSession =
          await stripe.checkout.sessions.retrieve(
            purchase.checkoutSessionId
          );

        if (
          existingSession.status === "open" &&
          existingSession.url
        ) {
          return res.status(200).json({
            success: true,
            message: "Existing checkout session found",
            checkoutUrl: existingSession.url,
          });
        }
      } catch {
        purchase.checkoutSessionId = null;
      }
    }

    const clientURL = process.env.CLIENT_URL;

    if (!clientURL) {
      throw new Error("CLIENT_URL is not configured");
    }

    const checkoutSession =
      await stripe.checkout.sessions.create({
        mode: "payment",

        line_items: [
          {
            price_data: {
              currency: "usd",

              product_data: {
                name: artwork.title,
                description: artwork.description,
              },

              unit_amount: amountInCents,
            },

            quantity: 1,
          },
        ],

        metadata: {
          purchaseId: purchase._id.toString(),
          buyerId: buyerId.toString(),
          artworkId: artwork._id.toString(),
        },

        success_url:
          `${clientURL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,

        cancel_url:
          `${clientURL}/payment/cancel`,
      });

    purchase.checkoutSessionId = checkoutSession.id;

    await purchase.save();

    return res.status(200).json({
      success: true,
      message: "Checkout session created successfully",
      checkoutUrl: checkoutSession.url,
    });

  } catch (error) {
    console.error("Stripe Checkout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create checkout session",
    });
  }
};


// STRIPE WEBHOOK
const handleStripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];

  let event;

  // 1. Verify Stripe webhook signature
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );

  } catch (error) {
    console.error(
      "Webhook Signature Error:",
      error.message
    );

    return res.status(400).send(
      `Webhook Error: ${error.message}`
    );
  }

  try {
    // 2. Handle successful Checkout Session
    if (event.type === "checkout.session.completed") {
      const checkoutSession = event.data.object;

      // Confirm actual payment
      if (
        checkoutSession.payment_status !== "paid"
      ) {
        return res.status(200).json({
          received: true,
          message: "Payment is not completed",
        });
      }

      // Confirm payment mode
      if (checkoutSession.mode !== "payment") {
        return res.status(400).json({
          success: false,
          message: "Invalid payment mode",
        });
      }

      const {
        purchaseId,
        buyerId,
        artworkId,
      } = checkoutSession.metadata || {};

      if (
        !mongoose.isValidObjectId(purchaseId) ||
        !mongoose.isValidObjectId(buyerId) ||
        !mongoose.isValidObjectId(artworkId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid Stripe metadata",
        });
      }

      // 3. Find matching purchase
      const purchase = await Purchase.findById(
        purchaseId
      );

      if (!purchase) {
        return res.status(404).json({
          success: false,
          message: "Purchase not found",
        });
      }

      // 4. Verify session and ownership
      if (
        purchase.checkoutSessionId !== checkoutSession.id ||
        purchase.buyer.toString() !== buyerId ||
        purchase.artwork.toString() !== artworkId
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment verification failed",
        });
      }

      // 5. Verify amount and currency
      const expectedAmount = Math.round(
        Number(purchase.amount) * 100
      );

      if (
        checkoutSession.currency !== "usd" ||
        checkoutSession.amount_total !== expectedAmount
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment amount verification failed",
        });
      }

      // 6. Verify Payment Intent
      const paymentIntentId =
        typeof checkoutSession.payment_intent === "string"
          ? checkoutSession.payment_intent
          : checkoutSession.payment_intent?.id;

      if (!paymentIntentId) {
        return res.status(400).json({
          success: false,
          message: "Payment Intent not found",
        });
      }

      // 7. Complete purchase after verification
      await completePurchase(
        purchaseId,
        paymentIntentId
      );
    }

    return res.status(200).json({
      received: true,
    });

  } catch (error) {
    console.error(
      "Webhook Processing Error:",
      error
    );

    // Stripe can retry when it receives a 500 response.
    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};


module.exports = {
  createCheckoutSession,
  handleStripeWebhook,
};
