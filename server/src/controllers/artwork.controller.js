const mongoose = require("mongoose");
const Artwork = require("../models/Artwork");

const createArtwork = async (req, res) => {
  try {
    const {
      title,
      description,
      imageURL,
      price,
      category,
    } = req.body;

    // Validate required fields
    if (!title || !description || !imageURL || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Validate price
    if (Number(price) < 0 || !Number.isFinite(Number(price))) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    const artwork = await Artwork.create({
      title,
      description,
      imageURL,
      price: Number(price),
      category,

      // Get artist information from authenticated user
      artist: req.user._id,
      artistName: req.user.name,
    });

    return res.status(201).json({
      success: true,
      message: "Artwork created successfully",
      artwork,
    });
  } catch (error) {
    console.error("Create artwork error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create artwork",
    });
  }
};


const getMyArtworks = async (req, res) => {
  try {
    const artworks = await Artwork.find({
      artist: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: artworks.length,
      artworks,
    });
  } catch (error) {
    console.error("Get my artworks error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your artworks",
    });
  }
};

const updateArtwork = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artwork ID",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "imageURL",
      "price",
      "category",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (
      updates.price !== undefined &&
      (!Number.isFinite(Number(updates.price)) ||
        Number(updates.price) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);
    }

    const artwork = await Artwork.findOneAndUpdate(
      {
        _id: id,
        artist: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!artwork) {
      return res.status(404).json({
        success: false,
        message: "Artwork not found or you do not own this artwork",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Artwork updated successfully",
      artwork,
    });
  } catch (error) {
    console.error("Update artwork error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update artwork",
    });
  }
};

const deleteArtwork = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artwork ID",
      });
    }

    const artwork = await Artwork.findOneAndDelete({
      _id: id,
      artist: req.user._id,
    });

    if (!artwork) {
      return res.status(404).json({
        success: false,
        message: "Artwork not found or you do not own this artwork",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Artwork deleted successfully",
    });
  } catch (error) {
    console.error("Delete artwork error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete artwork",
    });
  }
};


const getAllArtworks = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 12)
    );

    const skip = (page - 1) * limit;

    const escapeRegex = (value) =>
      String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const filter = {
      isPublished: true,
    };

    const search = typeof req.query.search === "string"
      ? req.query.search.trim()
      : "";

    if (search) {
      const pattern = escapeRegex(search);

      filter.$or = [
        { title: { $regex: pattern, $options: "i" } },
        { description: { $regex: pattern, $options: "i" } },
      ];
    }

    const category = typeof req.query.category === "string"
      ? req.query.category.trim()
      : "";

    if (category && category !== "All") {
      filter.category = category;
    }

    const sortOptions = {
      default: { createdAt: -1 },
      newest: { createdAt: -1 },
      "low-to-high": { price: 1 },
      "high-to-low": { price: -1 },
    };

    const sortKey =
      typeof req.query.sort === "string" &&
      Object.prototype.hasOwnProperty.call(sortOptions, req.query.sort)
        ? req.query.sort
        : "default";

    const sortBy = sortOptions[sortKey];

    const [artworks, totalArtworks] = await Promise.all([
      Artwork.find(filter)
        .sort(sortBy)
        .skip(skip)
        .limit(limit),
      Artwork.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: artworks.length,
      totalArtworks,
      currentPage: page,
      totalPages: Math.ceil(totalArtworks / limit),
      artworks,
    });
  } catch (error) {
    console.error("Get all artworks error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch artworks",
    });
  }
};

const getArtworkById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artwork ID",
      });
    }

    const artwork = await Artwork.findOne({
      _id: id,
      isPublished: true,
    });

    if (!artwork) {
      return res.status(404).json({
        success: false,
        message: "Artwork not found",
      });
    }

    return res.status(200).json({
      success: true,
      artwork,
    });
  } catch (error) {
    console.error("Get artwork details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch artwork details",
    });
  }
};

module.exports = {
  createArtwork,
  getMyArtworks,
  updateArtwork, deleteArtwork,
  getAllArtworks, getArtworkById,
};
